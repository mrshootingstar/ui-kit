/**
 * Writes the opt-in CSS entry points next to the library build:
 * - dist/core.css: structure and states only (no token values, beyond the three accessibility fallbacks);
 * - dist/css/<Component>.css: one component's CSS with what it shares, for projects that import only what they use;
 * - dist/presets/<name>.css: each preset as a token file only;
 * - dist/presets/<name>/system.css and dist/presets/<name>/<Component>.css: the same preset split into
 *   its system layer and each component's tokens, for pages that load only what they render (#92);
 * - dist/stylelint/: the token-only preset and the house-shape rule, copied from tooling/stylelint.
 * `@import`s of the kit's own files are inlined; nothing else is touched.
 */
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentCss, componentCssText, inline } from './component-css.ts';
import { compGroups, splitPreset } from './preset-split.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const dist = join(root, 'dist');

function write(path: string, css: string, quiet = false) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, css);
  if (!quiet) console.log(`Wrote ${relative(root, path)}`);
}

write(join(dist, 'core.css'), inline(join(src, 'core.css')));

const components = Object.fromEntries(Object.keys(componentCss).map((name) => [name, componentCssText(src, name)]));
for (const [name, css] of Object.entries(components)) write(join(dist, 'css', `${name}.css`), css);

const presets = join(src, 'tokens', 'presets');
const base = JSON.parse(readFileSync(join(src, 'tokens', 'base.json'), 'utf8')) as { tokens: Record<string, unknown> };
const groupOf = compGroups(base.tokens);
for (const file of readdirSync(presets)) {
  const name = basename(file, '.css');
  const preset = readFileSync(join(presets, file), 'utf8');
  write(join(dist, 'presets', file), preset);
  const split = splitPreset(name, preset, groupOf, components);
  write(join(dist, 'presets', name, 'system.css'), split.system);
  for (const [component, css] of Object.entries(split.components)) write(join(dist, 'presets', name, `${component}.css`), css, true);
  console.log(`Split ${name} into system.css and ${Object.keys(split.components).length} component token files`);
}

copyFileSync(join(src, 'tokens', 'base.json'), join(dist, 'tokens.json'));
console.log('Copied tokens.json');

// The stylelint presets also ship in the package, for npm consumers who can't install the tooling subfolder.
const stylelintSource = join(root, 'tooling', 'stylelint');
mkdirSync(join(dist, 'stylelint'), { recursive: true });
for (const file of ['tokens.js', 'tokens.d.ts', 'house-shape.js', 'token-prefix.js', 'font-tokens.js'])
  copyFileSync(join(stylelintSource, file), join(dist, 'stylelint', file));
console.log('Copied stylelint presets');
