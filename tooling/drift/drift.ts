#!/usr/bin/env tsx
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { categories, countDrift, parseLegacyList } from './drift-count.ts';

const extensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mts', '.mjs', '.cts', '.cjs']);
const skipped = new Set(['node_modules', 'dist', 'build', 'coverage', 'storybook-static', '.git']);

function files(path: string): string[] {
  if (statSync(path).isFile()) return extensions.has(extname(path)) && !path.endsWith('.d.ts') ? [path] : [];
  return readdirSync(path)
    .filter((name) => !skipped.has(name) && !name.endsWith('.noindex'))
    .flatMap((name) => files(join(path, name)));
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { legacy: { type: 'string' }, fail: { type: 'boolean', default: false } },
});
const [target] = positionals;
if (!target) {
  console.error('Usage: pnpm drift <path> [--legacy names.txt] [--fail]');
  process.exit(2);
}

const legacy = values.legacy ? parseLegacyList(readFileSync(values.legacy, 'utf8')) : [];
const drift = countDrift(
  files(target).map((fileName) => ({ fileName, text: readFileSync(fileName, 'utf8') })),
  legacy,
);
for (const category of categories) console.log(`${category}\t${drift[category]}`);
const total = categories.reduce((sum, category) => sum + drift[category], 0);
console.log(`total\t${total}`);
// --fail turns any drift into a non-zero exit, for a consumer's gate.
if (values.fail && total > 0) process.exit(1);
