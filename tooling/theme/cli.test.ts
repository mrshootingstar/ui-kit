// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { themeFile } from './cli';

const base = JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', 'src', 'tokens', 'base.json'), 'utf8'));
const work = mkdtempSync(join(tmpdir(), 'ui-kit-theme-'));
afterAll(() => rmSync(work, { recursive: true, force: true }));

const write = (name: string, preset: unknown) => {
  const path = join(work, name);
  writeFileSync(path, JSON.stringify(preset));
  return path;
};
const seeds = { primary: '#3f5f90', secondary: '#6b5f3a', tertiary: '#3d6e6a' };

describe('ui-kit-theme', () => {
  it('writes every mode and contrast, the new roles and declared accents', async () => {
    const css = await themeFile(write('example.preset.json', { seeds, accents: { water: '#4a7398' } }), base);
    expect(css).toContain('@layer kit {');
    expect(css).toContain('--kit-sys-color-primary-fixed:');
    expect(css).toContain('--kit-sys-color-on-accent-water-container:');
    expect(css).toContain('[data-mode="dark"][data-contrast="high"]');
    expect(css).not.toContain('[data-example]');
    expect(css).not.toContain('prefers-color-scheme');
  });

  it('with systemMode, follows the system dark setting wherever no data-mode is set, after the light defaults', async () => {
    const css = await themeFile(write('system.json', { seeds }), base, { systemMode: true });
    const media = css.indexOf('@media (prefers-color-scheme: dark) {');
    expect(media).toBeGreaterThan(css.indexOf(':not([data-mode]):not([data-contrast]),'));
    const inside = css.slice(media, css.indexOf('\n  }\n', css.lastIndexOf('[data-contrast="high"] {')));
    const value = (text: string, selector: string) => new RegExp(`${selector.replace(/[[\]()":]/g, '\\$&')}[^{]*\\{[^}]*--kit-sys-color-surface: ([^;]+);`).exec(text)?.[1];
    const darkMedium = value(css, '[data-mode="dark"]:not([data-contrast])');
    expect(darkMedium).toBeDefined();
    expect(value(inside, ':not([data-mode]):not([data-contrast])')).toBe(darkMedium);
    expect(inside).not.toContain('[data-mode="light"]');
    expect(inside).not.toContain('[data-mode="dark"]');
  });

  it('re-resolves aliases on a scope', async () => {
    const css = await themeFile(write('scoped.json', { seeds }), base, { scope: '[data-example]' });
    expect(css).toMatch(/:where\(:root, \[data-theme\], \[data-mode\], \[data-contrast\], \[data-density\], \[data-example\]\) \{\n\s+--kit-sys-typeface-brand: var\(/);
  });

  it('fails a preset whose pinned accent tone is below 4.5:1', async () => {
    await expect(themeFile(write('pale.json', { seeds, accents: { pale: { seed: '#4a7398', ink: { light: 92, dark: 8 } } } }), base)).rejects.toThrow(/accent-pale on surface/);
  });

  it('names the file and path of an invalid preset', async () => {
    await expect(themeFile(write('bad.json', { seeds: { ...seeds, primary: 'blue' } }), base)).rejects.toThrow(/bad\.json[\s\S]*seeds\.primary/);
  });
});

describe('theme scope', () => {
  it('re-resolves aliases on every theme attribute in the shipped token files', () => {
    for (const file of ['tokens.css', 'presets/m3-expressive.css', 'presets/plain.css']) {
      const css = readFileSync(join(import.meta.dirname, '..', '..', 'src', 'tokens', file), 'utf8');
      expect(css, file).toContain(':where(:root, [data-theme], [data-mode], [data-contrast], [data-density]) {');
    }
  });

  it('builds the README preset example', async () => {
    const readme = readFileSync(join(import.meta.dirname, '..', '..', 'README.md'), 'utf8');
    const example = /```json\n([\s\S]+?)\n```/.exec(readme.slice(readme.indexOf('### Seeds')))![1]!;
    const css = await themeFile(write('readme.preset.json', JSON.parse(example)), base);
    expect(css).toContain('--kit-sys-color-accent-mark:');
  });
});
