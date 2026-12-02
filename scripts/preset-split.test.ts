// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { componentCss, componentCssText } from './component-css.ts';
import { compGroups, splitPreset } from './preset-split.ts';

const src = join(import.meta.dirname, '..', 'src');
const presetDir = join(src, 'tokens', 'presets');
const groupOf = compGroups((JSON.parse(readFileSync(join(src, 'tokens', 'base.json'), 'utf8')) as { tokens: Record<string, unknown> }).tokens);
const components = Object.fromEntries(Object.keys(componentCss).map((name) => [name, componentCssText(src, name)]));

/** Every custom property declaration as `selector path | property: value`, comments ignored. */
function declarations(css: string) {
  const found = new Set<string>();
  const stack: string[] = [];
  let text = '';
  for (const char of css.replace(/\/\*[\s\S]*?\*\//g, '')) {
    if (char === '{') {
      stack.push(text.trim().replace(/\s+/g, ' '));
      text = '';
    } else if (char === '}' || char === ';') {
      const declaration = /^(--[\w-]+)\s*:\s*([\s\S]*)$/.exec(text.trim());
      if (declaration) found.add(`${stack.join(' > ')} | ${declaration[1]}: ${declaration[2]!.trim()}`);
      if (char === '}') stack.pop();
      text = '';
    } else text += char;
  }
  return found;
}

const declared = (css: string) => new Set([...declarations(css)].map((line) => /\| (--[\w-]+):/.exec(line)![1]!));
const used = (css: string) => new Set([...css.matchAll(/var\((--kit-[a-z0-9-]+)/g)].map((match) => match[1]!));

describe.each(readdirSync(presetDir).filter((file) => file.endsWith('.css')))('preset %s split', (file) => {
  const name = basename(file, '.css');
  const preset = readFileSync(join(presetDir, file), 'utf8');
  const split = splitPreset(name, preset, groupOf, components);

  it('has one token file per public component', () => {
    expect(Object.keys(split.components).sort()).toEqual(Object.keys(componentCss).sort());
  });

  it('keeps comp tokens out of system.css and only comp tokens in the component files', () => {
    expect([...declared(split.system)].filter((token) => token.startsWith('--kit-comp-'))).toEqual([]);
    for (const css of Object.values(split.components)) expect([...declared(css)].filter((token) => !token.startsWith('--kit-comp-'))).toEqual([]);
  });

  it('declares exactly the all-in-one set per selector across system.css and every component file', () => {
    const union = new Set([split.system, ...Object.values(split.components)].flatMap((css) => [...declarations(css)]));
    expect([...union].sort()).toEqual([...declarations(preset)].sort());
  });

  it.each(Object.keys(componentCss))('resolves every token %s reads from system.css plus its own file', (component) => {
    const css = components[component]!;
    const available = declared(`${split.system}\n${split.components[component]}`);
    const local = declared(css);
    const missing = [...used(css)].filter((token) => !available.has(token) && !local.has(token));
    expect(missing).toEqual([]);
  });
});
