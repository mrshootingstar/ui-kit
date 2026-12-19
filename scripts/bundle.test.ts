// @vitest-environment node
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { build, type Rollup } from 'vite';
import { describe, expect, it } from 'vitest';
import { iconNames, iconPath, type IconName } from '../src/icons';

const src = join(import.meta.dirname, '..', 'src');
const components = readdirSync(join(src, 'components'));
const kebab = (name: string) => name.replace(/[a-z](?=[A-Z])/g, '$&-').toLowerCase();

const external = [/^react($|\/)/, /^react-dom($|\/)/, /^react-aria-components($|\/)/, /^@internationalized\/date($|\/)/];

// esbuild, vite's own peer, keeps a module-level call unless it is marked pure, where Rollup-style bundlers know more built-ins.
type Esbuild = { build: (options: object) => Promise<{ outputFiles: { text: string }[] }> };
const esbuild: Esbuild = createRequire(createRequire(import.meta.url).resolve('vite'))('esbuild');

/** Bundles the same entry with esbuild, minified, the way an esbuild-based consumer would, and returns the code. */
async function bundleWithEsbuild(source: string) {
  const result = await esbuild.build({
    stdin: { contents: source, resolveDir: src, loader: 'ts' },
    bundle: true,
    write: false,
    format: 'esm',
    minify: true,
    jsx: 'automatic',
    external: ['react', 'react/*', 'react-dom', 'react-dom/*', 'react-aria-components', '@internationalized/date'],
    logLevel: 'silent',
  });
  return result.outputFiles[0]!.text;
}

const module = (name: string) => JSON.stringify(join(src, name));

/** Bundles an entry module that imports from the kit's sources the way a consumer's bundler would, and returns the code. */
async function bundle(source: string) {
  const entry = '\0entry';
  const output = (await build({
    configFile: false,
    logLevel: 'silent',
    plugins: [
      {
        name: 'entry',
        resolveId: (id) => (id === 'entry' ? entry : null),
        load: (id) => (id === entry ? source : null),
      },
    ],
    build: {
      write: false,
      minify: false,
      rollupOptions: {
        input: 'entry',
        external,
        preserveEntrySignatures: 'strict',
      },
    },
  })) as Rollup.RollupOutput[] | Rollup.RollupOutput;
  const [result] = Array.isArray(output) ? output : [output];
  return result!.output.map((chunk) => (chunk.type === 'chunk' ? chunk.code : '')).join('\n');
}

describe('tree-shaking', () => {
  it('importing Button alone pulls in no other component', async () => {
    const code = await bundle(`export { Button } from ${module('core.ts')};`);
    expect(code).toContain('"kit-button');
    const others = components.filter((name) => name !== 'Button').map((name) => `kit-${kebab(name)}`);
    expect(others.filter((block) => new RegExp(`["' ]${block}["_ ]`).test(code))).toEqual([]);
  }, 60_000);

  // A first-load route: a few core components and three glyphs imported by name (#203).
  const namedGlyphs = `
    export { Button, Dialog, TabLinks, TextField } from ${module('core.ts')};
    export { iconCheck, iconClose, iconMoreVert, iconViewBox } from ${module('icons.ts')};
  `;
  // The glyphs imported above, and those TabLinks draws itself.
  const used: IconName[] = ['check', 'close', 'more_vert', 'error', 'chevron_left', 'chevron_right'];

  it.each([
    ['vite', bundle],
    ['esbuild', bundleWithEsbuild],
  ])('glyphs imported by name bring no other glyph (%s)', async (_, bundler) => {
    const code = await bundler(namedGlyphs);
    expect(used.filter((name) => !code.includes(iconPath(name)))).toEqual([]);
    expect(iconNames.filter((name) => !used.includes(name) && code.includes(iconPath(name)))).toEqual([]);
  }, 60_000);
});
