// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseFile, preset, tokenGroup } from './schema';

const tokens = join(import.meta.dirname, '..', '..', 'tokens');
const json = (path: string) => JSON.parse(readFileSync(path, 'utf8')) as unknown;
const inFolder = (folder: string) => readdirSync(join(tokens, folder)).filter((file) => file.endsWith('.json')).map((file) => join(tokens, folder, file));

describe('token schema', () => {
  it.each([join(tokens, 'ref.json'), join(tokens, 'sys.json'), ...inFolder('comp')])('accepts %s', (file) => {
    expect(() => parseFile(tokenGroup, json(file), file)).not.toThrow();
  });

  it.each([...inFolder('presets'), ...inFolder('test-presets')])('accepts preset %s', (file) => {
    expect(() => parseFile(preset, json(file), file)).not.toThrow();
  });

  it.each([
    ['a token without a value', { sys: { gap: { $type: 'dimension' } } }],
    ['an unknown type', { sys: { gap: { $type: 'size', $value: '4px' } } }],
    ['an empty value', { sys: { gap: { $type: 'dimension', $value: '' } } }],
    ['a non-finite number', { sys: { scale: { $type: 'number', $value: Number.POSITIVE_INFINITY } } }],
    ['a camel-case name', { sys: { bigGap: { $type: 'dimension', $value: '4px' } } }],
    ['an unknown token field', { sys: { gap: { $type: 'dimension', $value: '4px', value: '4px' } } }],
    ['a token without a type', { sys: { gap: { $value: '4px' } } }],
    ['a numeric colour', { sys: { color: { $type: 'color', primary: { $value: 255 } } } }],
    ['a word for a colour', { sys: { primary: { $type: 'color', $value: 'blue-ish' } } }],
    ['a unitless dimension', { sys: { gap: { $type: 'dimension', $value: '4' } } }],
    ['a duration in seconds', { sys: { fast: { $type: 'duration', $value: '0.1s' } } }],
    ['a font weight in words', { sys: { bold: { $type: 'fontWeight', $value: 'bold' } } }],
    ['a malformed alias', { sys: { primary: { $type: 'color', $value: '{primary}' } } }],
    ['a calc() with a word in it', { sys: { gap: { $type: 'dimension', $value: 'calc({sys.space.100} + auto)' } } }],
  ])('rejects %s', (_name, file) => {
    expect(() => parseFile(tokenGroup, file, 'example.json')).toThrow(/example\.json/);
  });

  it.each([
    ['color', '#0a0b0c'],
    ['color', 'color-mix(in srgb, {sys.color.shadow} 30%, transparent)'],
    ['color', '{sys.color.primary}'],
    ['dimension', '-0.0156rem'],
    ['dimension', 'calc({sys.border.thin} + {sys.space.200} + {sys.density.scale} * {sys.density.step})'],
    ['duration', '250ms'],
    ['fontWeight', 500],
    ['number', '38%'],
    ['cubicBezier', [0.2, 0, 0, 1]],
  ])('accepts a %s of %j, its type inherited from the group', (type, value) => {
    expect(() => parseFile(tokenGroup, { sys: { $type: type, one: { $value: value } } }, 'example.json')).not.toThrow();
  });

  it('rejects a preset with a malformed seed or an extra field', () => {
    const good = { seeds: { primary: '#112233', secondary: '#445566', tertiary: '#778899' }, tokens: {} };
    expect(() => parseFile(preset, good, 'p.json')).not.toThrow();
    expect(() => parseFile(preset, { ...good, seeds: { ...good.seeds, primary: 'red' } }, 'p.json')).toThrow(/seeds\.primary/);
    expect(() => parseFile(preset, { ...good, colours: {} }, 'p.json')).toThrow();
    expect(() => parseFile(preset, { ...good, status: { warning: { hue: 60, chroma: 60 }, error: '#a8324a' } }, 'p.json')).not.toThrow();
    expect(() => parseFile(preset, { ...good, status: { info: '#112233' } }, 'p.json')).toThrow(/status/);
    expect(() => parseFile(preset, { ...good, tones: { surface: { dark: 6 }, 'surface-container': { dark: { standard: 17, high: 21 } } } }, 'p.json')).not.toThrow();
    expect(() => parseFile(preset, { ...good, tones: { surface: { dark: { low: 6 } } } }, 'p.json')).toThrow(/tones/);
    expect(() => parseFile(preset, { ...good, tones: { outline: { light: 50, dark: 60 } } }, 'p.json')).not.toThrow();
    expect(() => parseFile(preset, { ...good, tones: { shadow: { light: 50 } } }, 'p.json')).toThrow(/tones/);
    expect(() => parseFile(preset, { ...good, tones: { 'inverse-surface': { light: 30 }, 'success-container': { dark: { high: 25 } } } }, 'p.json')).not.toThrow();
    expect(() => parseFile(preset, { ...good, floor: { darkest: 4 } }, 'p.json')).not.toThrow();
    expect(() => parseFile(preset, { ...good, floor: { lightest: 4 } }, 'p.json')).toThrow(/floor/);
    expect(() => parseFile(preset, { ...good, tones: { 'secondary-container': { light: { standard: 95, medium: 95 } } } }, 'p.json')).not.toThrow();
    expect(() => parseFile(preset, { ...good, tones: { 'primary-container': { light: 90, dark: 30 } } }, 'p.json')).not.toThrow();
    expect(() => parseFile(preset, { ...good, inverseNeutral: { light: { seed: 'primary', chroma: 12 } } }, 'p.json')).toThrow(/inverseNeutral/);
    expect(() => parseFile(preset, { ...good, inverseNeutral: { seed: 'primary', chroma: 12 } }, 'p.json')).not.toThrow();
  });
});
