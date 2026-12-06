/**
 * Turns token trees and preset seeds into CSS custom-property blocks. One implementation for the
 * kit's own token build and for `ui-kit-theme`, the consumer CLI.
 */
import StyleDictionary from 'style-dictionary';
import type { DesignTokens, TransformedToken } from 'style-dictionary/types';
import { contrastFailures, outlineWarnings } from './contrast.ts';
import { contrasts, defaultContrast, defaultMode, generateScheme, modes, type Contrast, type Mode, type SchemeOptions, type Seeds } from './schemes.ts';

export type Tree = { [key: string]: unknown };
export type Preset = SchemeOptions & { name: string; seeds: Seeds; tokens: Tree };

const isGroup = (value: unknown): value is Tree => typeof value === 'object' && value !== null;

export function merge(target: Tree, source: Tree): Tree {
  const result: Tree = { ...target };
  for (const [key, value] of Object.entries(source)) {
    const current = result[key];
    result[key] = isGroup(value) && !('$value' in value) && isGroup(current) ? merge(current, value) : value;
  }
  return result;
}

export function tokenPaths(tree: Tree, prefix: string[] = []): string[][] {
  return Object.entries(tree).flatMap(([key, value]) => {
    if (key.startsWith('$') || !isGroup(value)) return [];
    return '$value' in value ? [[...prefix, key]] : tokenPaths(value, [...prefix, key]);
  });
}

export const colorTokens = (scheme: Record<string, string>): Tree => ({
  sys: { color: Object.fromEntries(Object.entries(scheme).map(([role, hex]) => [role, { $type: 'color', $value: hex }])) },
});

export const isAlias = (token: TransformedToken) => typeof token.original.$value === 'string' && token.original.$value.includes('{');
export const isColor = (token: TransformedToken) => token.path[0] === 'sys' && token.path[1] === 'color';
export const hasPath = (paths: string[][]) => (token: TransformedToken) => paths.some((path) => path.join('.') === token.path.join('.'));

export async function block(tokens: Tree, selector: string, filter: (token: TransformedToken) => boolean) {
  const dictionary = new StyleDictionary({
    tokens: tokens as DesignTokens,
    usesDtcg: true,
    log: { warnings: 'disabled', verbosity: 'silent' },
    platforms: {
      css: {
        prefix: 'kit',
        transforms: ['name/kebab'],
        files: [{ destination: 'block.css', format: 'css/variables', filter, options: { selector, outputReferences: true, showFileHeader: false } }],
      },
    },
  });
  const [file] = await dictionary.formatPlatform('css');
  return String(file?.output ?? '').trim();
}

/** The selector for one preset (or a stand-alone token file, `null`) at one mode and contrast. */
export function schemeSelector(preset: string | null, mode: Mode, contrast: Contrast, defaultPreset?: string) {
  const choice = (attribute: string, value: string, fallback: boolean) =>
    fallback ? [`:not([${attribute}])`, `[${attribute}="${value}"]`] : [`[${attribute}="${value}"]`];
  const selectors: string[] = [];
  const themes = preset === null ? [''] : choice('data-theme', preset, preset === defaultPreset);
  for (const theme of themes)
    for (const scheme of choice('data-mode', mode, mode === defaultMode))
      for (const level of choice('data-contrast', contrast, contrast === defaultContrast))
        selectors.push(`:is(:root, [data-theme], [data-mode], [data-contrast])${theme}${scheme}${level}`);
  return selectors.join(',\n');
}

/** The colour roles of a preset at one mode and contrast. */
export const presetScheme = (preset: Preset, mode: Mode, contrast: Contrast) => generateScheme(preset.seeds, mode, contrast, preset);

/** Fails when any text pair of the preset, accents included, is below 4.5:1 at any mode and contrast. */
export function assertContrast(preset: Preset) {
  const failures = modes.flatMap((mode) =>
    contrasts.flatMap((contrast) => contrastFailures(presetScheme(preset, mode, contrast)).map((line) => `${mode} ${contrast}: ${line}`)),
  );
  if (failures.length > 0) throw new Error(`Preset ${preset.name} fails contrast:\n  ${failures.join('\n  ')}`);
}

/** Outline lines below 3:1 at any mode and contrast; the build prints them without failing. */
export function outlineNotes(preset: Preset): string[] {
  return modes.flatMap((mode) =>
    contrasts.flatMap((contrast) => outlineWarnings(presetScheme(preset, mode, contrast)).map((line) => `${mode} ${contrast}: ${line}`)),
  );
}

/** Density and reduced-motion blocks every token file carries. */
export function sharedBlocks(base: Tree, densities: Record<string, number>) {
  const durations = tokenPaths(base).filter((path) => path.slice(0, 3).join('.') === 'ref.motion.duration');
  return [
    ...Object.entries(densities).map(([density, scale]) => `[data-density="${density}"] {\n  --kit-sys-density-scale: ${scale};\n}`),
    `@media (prefers-reduced-motion: reduce) {\n  :root {\n${durations.map((path) => `    --kit-${path.join('-')}: 0.01ms;`).join('\n')}\n  }\n}`,
  ];
}

export type FileOptions = { base: Tree; attributes: readonly string[]; densities: Record<string, number>; scope?: string; systemMode?: boolean };

/** Under the system's dark setting, the dark scheme also applies wherever no `data-mode` is set. */
const systemDarkSelector = (contrast: Contrast) =>
  (contrast === defaultContrast ? [':not([data-contrast])', `[data-contrast="${contrast}"]`] : [`[data-contrast="${contrast}"]`])
    .map((level) => `:is(:root, [data-theme], [data-mode], [data-contrast]):not([data-mode])${level}`)
    .join(',\n');

/** One preset's own tokens: the base with the preset's overrides and its default scheme. */
export const ownTokens = (preset: Preset, base: Tree) => merge(merge(base, preset.tokens), colorTokens(presetScheme(preset, defaultMode, defaultContrast)));

/**
 * One preset as a stand-alone token file: its values apply without a data-theme attribute.
 * `scope` adds a selector on which alias tokens resolve again, for projects whose schemes live on their own elements.
 * `systemMode` makes a missing `data-mode` follow `prefers-color-scheme`, for pages that run no script.
 */
export async function presetBlocks(preset: Preset, { base, attributes, densities, scope, systemMode }: FileOptions) {
  const own = ownTokens(preset, base);
  const boundaries = [...attributes.map((name) => `[${name}]`), ...(scope ? [scope] : [])].join(', ');
  const result = [
    await block(own, ':root', (token) => !isAlias(token) && !isColor(token)),
    await block(own, `:where(:root, ${boundaries})`, isAlias),
  ];
  for (const mode of modes)
    for (const contrast of contrasts)
      result.push(await block(merge(own, colorTokens(presetScheme(preset, mode, contrast))), schemeSelector(null, mode, contrast), isColor));
  if (systemMode) {
    const dark: string[] = [];
    for (const contrast of contrasts) dark.push(await block(merge(own, colorTokens(presetScheme(preset, 'dark', contrast))), systemDarkSelector(contrast), isColor));
    result.push(`@media (prefers-color-scheme: dark) {\n${indent(dark.join('\n\n'))}\n}`);
  }
  return [...result, ...sharedBlocks(base, densities)];
}

const indent = (text: string) => text.replace(/^(?=.)/gm, '  ');
export const layered = (header: string, parts: string[]) => `${header}\n@layer kit {\n${parts.map(indent).join('\n\n')}\n}\n`;
