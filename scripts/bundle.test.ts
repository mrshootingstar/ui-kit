// @vitest-environment node
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { build, type Rollup } from 'vite';
import { describe, expect, it } from 'vitest';

const src = join(import.meta.dirname, '..', 'src');
const components = readdirSync(join(src, 'components'));
const kebab = (name: string) => name.replace(/[a-z](?=[A-Z])/g, '$&-').toLowerCase();

/** Bundles `import { <name> } from 'ui-kit/core'` the way a consumer's bundler would, and returns the code. */
async function bundle(name: string) {
  const entry = '\0entry';
  const output = (await build({
    configFile: false,
    logLevel: 'silent',
    plugins: [
      {
        name: 'entry',
        resolveId: (id) => (id === 'entry' ? entry : null),
        load: (id) => (id === entry ? `export { ${name} } from ${JSON.stringify(join(src, 'core.ts'))};` : null),
      },
    ],
    build: {
      write: false,
      minify: false,
      rollupOptions: {
        input: 'entry',
        external: [/^react($|\/)/, /^react-dom($|\/)/, /^react-aria-components($|\/)/, /^@internationalized\/date($|\/)/],
        preserveEntrySignatures: 'strict',
      },
    },
  })) as Rollup.RollupOutput[] | Rollup.RollupOutput;
  const [result] = Array.isArray(output) ? output : [output];
  return result!.output.map((chunk) => (chunk.type === 'chunk' ? chunk.code : '')).join('\n');
}

describe('tree-shaking', () => {
  it('importing Button alone pulls in no other component', async () => {
    const code = await bundle('Button');
    expect(code).toContain('"kit-button');
    const others = components.filter((name) => name !== 'Button').map((name) => `kit-${kebab(name)}`);
    expect(others.filter((block) => new RegExp(`["' ]${block}["_ ]`).test(code))).toEqual([]);
  }, 60_000);
});
