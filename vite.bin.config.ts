import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { dirname, join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

type Bundled = { name: string; version: string; license: string; text: string };
type Manifest = { name: string; version: string; license?: string; author?: string | { name?: string }; repository?: string | { url?: string } };

const authorOf = ({ author }: Manifest) => (typeof author === 'string' ? author : (author?.name ?? 'not stated'));
const repositoryOf = ({ name, repository }: Manifest) =>
  typeof repository === 'string' ? repository : (repository?.url ?? `https://www.npmjs.com/package/${name}`);

/** The nearest folder above a bundled module that holds a package.json with a name: the package it came from. */
function packageOf(id: string): string | undefined {
  for (let folder = dirname(id); folder !== dirname(folder); folder = dirname(folder)) {
    const manifest = join(folder, 'package.json');
    if (existsSync(manifest) && (JSON.parse(readFileSync(manifest, 'utf8')) as { name?: string }).name) return folder;
  }
  return undefined;
}

/** Writes THIRD-PARTY-LICENSES.txt next to the bin: every bundled package with its licence text and NOTICE, if any. */
function thirdPartyLicenses(): Plugin {
  return {
    name: 'third-party-licenses',
    generateBundle() {
      const folders = new Set([...this.getModuleIds()].filter((id) => id.includes('/node_modules/')).flatMap((id) => packageOf(id) ?? []));
      const bundled = [...folders].map((folder): Bundled => {
        const manifest = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')) as Manifest;
        const file = readdirSync(folder).find((name) => /^(licen[cs]e|copying)(\.|$)/i.test(name));
        const license = manifest.license ?? 'UNKNOWN';
        if (license === 'UNKNOWN') throw new Error(`${manifest.name} is bundled into ui-kit-theme but declares no licence`);
        const fallback = `The package ships no licence file. Licence: ${license}. Author: ${authorOf(manifest)}. Source: ${repositoryOf(manifest)}.`;
        const notice = readdirSync(folder).find((name) => /^notice(\.|$)/i.test(name));
        const text = [file ? readFileSync(join(folder, file), 'utf8').trim() : fallback, ...(notice ? [readFileSync(join(folder, notice), 'utf8').trim()] : [])];
        return { name: manifest.name, version: manifest.version, license, text: text.join('\n\n') };
      });
      const unique = [...new Map(bundled.map((entry) => [`${entry.name}@${entry.version}`, entry])).values()].sort((a, b) => a.name.localeCompare(b.name));
      const source = [
        'ui-kit-theme bundles the following third-party packages. Their licences follow.',
        ...unique.map((entry) => `\n${'='.repeat(72)}\n${entry.name} ${entry.version} (${entry.license})\n${'='.repeat(72)}\n\n${entry.text}`),
      ].join('\n');
      this.emitFile({ type: 'asset', fileName: 'THIRD-PARTY-LICENSES.txt', source: `${source}\n` });
    },
  };
}

/** The prebuilt `ui-kit-theme` bin: one Node module with every dependency bundled, so it needs no TypeScript runner. */
export default defineConfig({
  plugins: [thirdPartyLicenses()],
  build: {
    ssr: 'tooling/theme/bin.ts',
    outDir: 'dist/bin',
    emptyOutDir: true,
    target: 'node22',
    minify: true,
    rollupOptions: {
      external: [...builtinModules, ...builtinModules.map((name) => `node:${name}`)],
      output: { entryFileNames: 'ui-kit-theme.js', banner: '#!/usr/bin/env node', inlineDynamicImports: true },
    },
  },
  ssr: { noExternal: true, target: 'node' },
});
