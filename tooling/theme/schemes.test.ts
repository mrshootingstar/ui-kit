import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { argbFromHex, Hct } from '@material/material-color-utilities';
import { contrastFailures, outlineWarnings, ratio, surfaceTiers, tierFailures } from './contrast';
import { contrasts, generateScheme, modes, type Seeds } from './schemes';

const presetsDir = join(import.meta.dirname, '..', '..', 'tokens', 'presets');
const presets = readdirSync(presetsDir).map((file) => ({
  name: file.replace('.json', ''),
  seeds: (JSON.parse(readFileSync(join(presetsDir, file), 'utf8')) as { seeds: Seeds }).seeds,
}));

const graphicPairs = [
  ['outline', 'surface'],
  ['secondary', 'surface'],
  ['on-surface-variant', 'surface-container-highest'],
] as const;

const cases = presets.flatMap((preset) =>
  modes.flatMap((mode) => contrasts.map((contrast) => ({ ...preset, mode, contrast }))),
);

describe.each(cases)('$name $mode $contrast', ({ seeds, mode, contrast }) => {
  const scheme = generateScheme(seeds, mode, contrast);

  it('meets 4.5:1 on every text pair', () => {
    expect(contrastFailures(scheme)).toEqual([]);
  });

  it('tonal button and icon-button pairs meet 4.5:1', () => {
    expect(ratio(scheme['on-secondary-container']!, scheme['secondary-container']!)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(graphicPairs)('%s against %s meets 3:1 for control graphics and focus', (fg, bg) => {
    expect(ratio(scheme[fg]!, scheme[bg]!)).toBeGreaterThanOrEqual(3);
  });
});

describe('scheme options', () => {
  const seeds = { primary: '#3f5f90', secondary: '#6b5f3a', tertiary: '#3d6e6a' };

  it('leaves 0.5 output unchanged without options', () => {
    expect(generateScheme(seeds, 'light', 'medium', {})).toEqual(generateScheme(seeds, 'light', 'medium'));
  });

  it('generates surface-tint and every fixed role', () => {
    const scheme = generateScheme(seeds, 'dark', 'high');
    for (const hue of ['primary', 'secondary', 'tertiary'])
      for (const role of [`${hue}-fixed`, `${hue}-fixed-dim`, `on-${hue}-fixed`, `on-${hue}-fixed-variant`])
        expect(scheme[role]).toMatch(/^#[0-9a-f]{6}$/);
    expect(scheme['surface-tint']).toBe(scheme.primary);
  });

  it('accepts HCT seeds', () => {
    const scheme = generateScheme({ primary: { hue: 272, chroma: 40 }, secondary: { hue: 308, chroma: 26 }, tertiary: { hue: 195, chroma: 28 } }, 'light', 'medium');
    expect(contrastFailures(scheme)).toEqual([]);
  });

  it('takes neutral seeds per mode and from a brand seed', () => {
    const plain = generateScheme(seeds, 'light', 'medium');
    const warm = generateScheme(seeds, 'light', 'medium', { neutral: { light: { hue: 120, chroma: 3 }, dark: '#202840' } });
    const fromSeed = generateScheme(seeds, 'dark', 'medium', { neutral: { seed: 'secondary', chroma: 4 }, neutralVariant: { seed: 'secondary', chroma: 8 } });
    expect(warm.surface).not.toBe(plain.surface);
    expect(contrastFailures(fromSeed)).toEqual([]);
  });

  it('switches the variant', () => {
    expect(generateScheme(seeds, 'light', 'medium', { variant: 'vibrant' }).surface).not.toBe(generateScheme(seeds, 'light', 'medium').surface);
  });

  it('pins a brand role to a tone per mode', () => {
    const tones = { 'primary-container': { light: 90, dark: 30 } };
    expect(generateScheme(seeds, 'light', 'medium', { tones })['primary-container']).not.toBe(generateScheme(seeds, 'dark', 'medium', { tones })['primary-container']);
  });

  it.each(modes.flatMap((mode) => contrasts.map((contrast) => [mode, contrast] as const)))('gives each accent four roles that pass in %s %s', (mode, contrast) => {
    const scheme = generateScheme(seeds, mode, contrast, { accents: { water: '#4a7398', ink: { seed: { hue: 166, chroma: 70 }, ink: { light: 38, dark: 65 } } } });
    for (const name of ['water', 'ink'])
      for (const role of [`accent-${name}`, `on-accent-${name}`, `accent-${name}-container`, `on-accent-${name}-container`]) expect(scheme[role]).toBeDefined();
    expect(contrastFailures(scheme)).toEqual([]);
  });

  it('pins surface roles from the neutral palette per mode and contrast level', () => {
    const tones = {
      surface: { dark: 6 },
      'surface-container-low': { dark: 12 },
      'surface-container': { dark: { standard: 17, medium: 18, high: 20 } },
      'surface-container-high': { dark: 22 },
      'surface-container-highest': { dark: { standard: 27, medium: 27, high: 32 } },
      'surface-bright': { dark: { high: 34 } },
    };
    const base = generateScheme(seeds, 'dark', 'standard');
    const standard = generateScheme(seeds, 'dark', 'standard', { tones });
    const medium = generateScheme(seeds, 'dark', 'medium', { tones });
    const high = generateScheme(seeds, 'dark', 'high', { tones });
    expect(standard.surface).not.toBe(base.surface);
    expect(standard.background).toBe(standard.surface);
    expect(medium['surface-container']).not.toBe(standard['surface-container']);
    expect(medium['surface-bright']).toBe(generateScheme(seeds, 'dark', 'medium')['surface-bright']);
    expect(high['surface-bright']).not.toBe(medium['surface-bright']);
    expect(ratio(high['surface-container-highest']!, high.surface!)).toBeGreaterThan(ratio(standard['surface-container-highest']!, standard.surface!));
    expect(generateScheme(seeds, 'light', 'medium', { tones })).toEqual(generateScheme(seeds, 'light', 'medium'));
    for (const scheme of [standard, medium, high]) expect(contrastFailures(scheme)).toEqual([]);
  });

  it('pins brand roles per contrast level; a level left out keeps the generated tone (#39)', () => {
    const tones = { 'secondary-container': { light: { standard: 95, medium: 95 } } };
    const generatedHigh = generateScheme(seeds, 'light', 'high');
    const standard = generateScheme(seeds, 'light', 'standard', { tones });
    const high = generateScheme(seeds, 'light', 'high', { tones });
    expect(standard['secondary-container']).not.toBe(generateScheme(seeds, 'light', 'standard')['secondary-container']);
    expect(high['secondary-container']).toBe(generatedHigh['secondary-container']);
    expect(high['on-secondary-container']).toBe(generatedHigh['on-secondary-container']);
    expect(generateScheme(seeds, 'dark', 'standard', { tones })).toEqual(generateScheme(seeds, 'dark', 'standard'));
  });

  it('still takes a single brand tone per mode', () => {
    const tones = { 'primary-container': { light: 90, dark: 30 } };
    for (const contrast of ['standard', 'high'] as const) {
      expect(generateScheme(seeds, 'light', contrast, { tones })['primary-container']).toBe(generateScheme(seeds, 'light', 'standard', { tones })['primary-container']);
    }
  });

  it('draws the inverse surface from its own palette when inverseNeutral is set (#42)', () => {
    const warm = { neutral: { seed: 'secondary' as const, chroma: 3 } };
    const tinted = { ...warm, inverseNeutral: { light: { seed: 'primary' as const, chroma: 12 }, dark: { seed: 'primary' as const, chroma: 12 } } };
    for (const contrast of ['standard', 'medium', 'high'] as const) {
      const plain = generateScheme(seeds, 'light', contrast, warm);
      const scheme = generateScheme(seeds, 'light', contrast, tinted);
      expect(scheme['inverse-surface']).not.toBe(plain['inverse-surface']);
      expect(scheme.surface).toBe(plain.surface);
      expect(scheme['inverse-primary']).toBe(plain['inverse-primary']);
      expect(ratio(scheme['inverse-on-surface']!, scheme['inverse-surface']!)).toBeGreaterThanOrEqual(4.5);
      expect(contrastFailures(scheme)).toEqual([]);
    }
  });

  it('pins the inverse surface; its text follows when only the fill is pinned (#47)', () => {
    const tones = { 'inverse-surface': { light: 30 } };
    const plain = generateScheme(seeds, 'light', 'medium');
    const scheme = generateScheme(seeds, 'light', 'medium', { tones });
    expect(scheme['inverse-surface']).not.toBe(plain['inverse-surface']);
    expect(scheme['inverse-on-surface']).not.toBe(plain['inverse-on-surface']);
    expect(ratio(scheme['inverse-on-surface']!, scheme['inverse-surface']!)).toBeGreaterThanOrEqual(4.5);
    const tinted = generateScheme(seeds, 'light', 'medium', { tones, inverseNeutral: { seed: 'primary', chroma: 12 } });
    expect(tinted['inverse-surface']).not.toBe(scheme['inverse-surface']);
    expect(generateScheme(seeds, 'dark', 'medium', { tones })).toEqual(generateScheme(seeds, 'dark', 'medium'));
  });

  it('pins outlines from the neutral-variant palette per contrast level and warns below 3:1 (#49)', () => {
    const tones = { outline: { dark: { standard: 63 } }, 'outline-variant': { dark: { standard: 53 } } };
    const plain = generateScheme(seeds, 'dark', 'standard');
    const scheme = generateScheme(seeds, 'dark', 'standard', { tones });
    expect(scheme.outline).not.toBe(plain.outline);
    expect(scheme['outline-variant']).not.toBe(plain['outline-variant']);
    expect(generateScheme(seeds, 'dark', 'high', { tones }).outline).toBe(generateScheme(seeds, 'dark', 'high').outline);
    expect(outlineWarnings(scheme)).toEqual([]);
    const faint = generateScheme(seeds, 'dark', 'standard', { tones: { outline: { dark: 25 } } });
    expect(outlineWarnings(faint)[0]).toMatch(/^outline on surface is \d\.\d\d:1, below 3:1/);
    expect(contrastFailures(faint)).toEqual([]);
  });

  it('pins status roles from their own palettes, with readable text (#50)', () => {
    const tones = { 'success-container': { light: 90, dark: 30 }, 'error-container': { light: 90, dark: 30 } };
    for (const mode of ['light', 'dark'] as const) {
      const plain = generateScheme(seeds, mode, 'medium');
      const scheme = generateScheme(seeds, mode, 'medium', { tones });
      expect(scheme['success-container']).not.toBe(plain['success-container']);
      expect(scheme['error-container']).not.toBe(plain['error-container']);
      expect(scheme['warning-container']).toBe(plain['warning-container']);
      expect(contrastFailures(scheme)).toEqual([]);
    }
  });

  it('keeps every role above the floor tone except shadow and scrim (#48)', () => {
    const tone = (hex: string) => Hct.fromInt(argbFromHex(hex)).tone;
    for (const mode of ['light', 'dark'] as const) {
      const plain = generateScheme(seeds, mode, 'high');
      const scheme = generateScheme(seeds, mode, 'high', { floor: { darkest: 4 }, accents: { mint: '#3a9a7a' } });
      expect(Object.values(plain)).toContain('#000000');
      for (const [role, hex] of Object.entries(scheme)) if (role !== 'shadow' && role !== 'scrim') expect(tone(hex), role).toBeGreaterThanOrEqual(3.5);
      expect(scheme.shadow).toBe('#000000');
    }
  });

  it('reports container tiers that collapse into the page', () => {
    const scheme = generateScheme(seeds, 'dark', 'medium', { tones: { surface: { dark: 12 }, 'surface-container-low': { dark: 12 } } });
    expect(tierFailures(scheme)[0]).toMatch(/^surface-container-low is 1\.00:1 against surface, too close to surface/);
    expect(contrastFailures(scheme)).toEqual(expect.arrayContaining(tierFailures(scheme)));
  });

  it('moves only the status roles it is given', () => {
    const base = generateScheme(seeds, 'light', 'medium');
    const moved = generateScheme(seeds, 'light', 'medium', { status: { warning: { hue: 60, chroma: 60 }, error: '#a8324a' } });
    for (const role of ['warning', 'warning-container', 'error', 'error-container']) expect(moved[role]).not.toBe(base[role]);
    for (const role of ['success', 'success-container', 'primary', 'secondary', 'tertiary', 'surface']) expect(moved[role]).toBe(base[role]);
  });

  it.each(modes.flatMap((mode) => contrasts.map((contrast) => [mode, contrast] as const)))('keeps moved status roles readable in %s %s', (mode, contrast) => {
    const status = { success: '#1f7a5c', warning: { hue: 60, chroma: 60 }, error: '#a8324a' };
    expect(contrastFailures(generateScheme(seeds, mode, contrast, { status }))).toEqual([]);
  });

  it('reports an accent ink tone that fails', () => {
    const scheme = generateScheme(seeds, 'light', 'medium', { accents: { pale: { seed: '#4a7398', ink: { light: 90, dark: 10 } } } });
    expect(contrastFailures(scheme).some((line) => line.startsWith('accent-pale on surface'))).toBe(true);
  });
});

describe('primary as link ink (#161)', () => {
  it('reads at 4.5:1 on every surface tier, for seeds all round the hue circle, in every mode and contrast', () => {
    const failures: string[] = [];
    for (let hue = 0; hue < 360; hue += 15)
      for (const mode of modes)
        for (const contrast of contrasts) {
          const scheme = generateScheme({ primary: { hue, chroma: 48 }, secondary: '#6b5f3a', tertiary: '#3d6e6a' }, mode, contrast);
          for (const tier of surfaceTiers) if (ratio(scheme.primary!, scheme[tier]!) < 4.5) failures.push(`${hue} ${mode} ${contrast} on ${tier}`);
        }
    expect(failures).toEqual([]);
  });

  it('steps away from pinned darker card tiers too, and leaves a pinned primary to the check', () => {
    const seeds: Seeds = { primary: '#e2a97c', secondary: '#ecc1f3', tertiary: '#174b32' };
    const tones = { surface: { light: 94 }, 'surface-container-high': { light: 88 }, 'surface-container-highest': { light: 86.5 } };
    for (const contrast of contrasts) {
      const scheme = generateScheme(seeds, 'light', contrast, { neutral: '#faebdb', tones });
      for (const tier of surfaceTiers) expect(ratio(scheme.primary!, scheme[tier]!), `${contrast} on ${tier}`).toBeGreaterThanOrEqual(4.5);
    }
    const pinned = generateScheme(seeds, 'light', 'standard', { neutral: '#faebdb', tones: { ...tones, primary: { light: 50 } } });
    expect(contrastFailures(pinned).some((line) => line.startsWith('primary on surface-container-highest'))).toBe(true);
  });
});
