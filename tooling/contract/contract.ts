/**
 * Enforces the compatibility promise (AGENTS.md, "Versioning and compatibility").
 *   pnpm contract    fails if contract/ is stale; if contract/history/ holds no released snapshot at or below
 *                    the version; if package.json's version is too small a step from that snapshot for the
 *                    contract change; or if a token value changed and the version's CHANGELOG entry doesn't name it.
 *   pnpm contract --update [--root <checkout>] [--out <dir>]
 *                    rewrites the snapshot (default: this checkout into contract/; commit it with the change).
 *                    Each snapshot folder gets a manifest.json (sha256 and line count per file); history
 *                    snapshots are verified against it. `pnpm release` copies contract/ to
 *                    contract/history/v<version>/ when it tags.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import {
  bumpAllows,
  bumpBetween,
  changedDependencies,
  changedValues,
  changelogSection,
  diffContracts,
  formatChanges,
  namedDependencies,
  parseVersion,
  previousRelease,
  unmentioned,
  type Contract,
} from './contract-compare.ts';
import { openUnionsFile, releaseBump, shapesFile, type Verdict } from './contract-classify.ts';
import { readContract } from './contract-extract.ts';

const root = join(import.meta.dirname, '..', '..');
const dir = join(root, 'contract');
const toText = (lines: string[]) => `${lines.join('\n')}\n`;
const toLines = (text: string) => text.split('\n').filter(Boolean);
/**
 * Files that 9.1.1 introduced; older snapshots lack them. Without api-shapes.txt every changed api.txt line is a
 * major; without an open-union list nothing was open.
 */
const introduced = new Set([shapesFile, openUnionsFile]);

function fail(message: string): never {
  console.error(`contract: ${message}`);
  process.exit(1);
}

function snapshotIn(folder: string): Contract | undefined {
  if (!existsSync(folder)) return undefined;
  const files = readdirSync(folder).filter((file) => file.endsWith('.txt'));
  if (files.length === 0) return undefined;
  return Object.fromEntries(files.map((file) => [file, toLines(readFileSync(join(folder, file), 'utf8'))]));
}

type Manifest = Record<string, { sha256: string; lines: number }>;
const manifestName = 'manifest.json';
const digest = (text: string) => createHash('sha256').update(text).digest('hex');

function writeSnapshot(folder: string, contract: Contract) {
  mkdirSync(folder, { recursive: true });
  for (const file of readdirSync(folder).filter((name) => name.endsWith('.txt'))) rmSync(join(folder, file));
  const manifest: Manifest = {};
  for (const [file, lines] of Object.entries(contract)) {
    const text = toText(lines);
    writeFileSync(join(folder, file), text);
    manifest[file] = { sha256: digest(text), lines: lines.length };
  }
  writeFileSync(join(folder, manifestName), `${JSON.stringify(manifest, null, 2)}\n`);
}

/** A released snapshot, verified against its manifest: every listed file present, non-empty and unchanged. */
function verifiedSnapshot(folder: string, name: string): Contract {
  const path = join(folder, manifestName);
  if (!existsSync(path)) fail(`${name}/${manifestName} is missing; the snapshot cannot be trusted.`);
  const manifest = JSON.parse(readFileSync(path, 'utf8')) as Manifest;
  const files = Object.keys(manifest);
  if (files.length === 0) fail(`${name}/${manifestName} lists no files.`);
  const extra = readdirSync(folder).filter((file) => file.endsWith('.txt') && !(file in manifest));
  if (extra.length > 0) fail(`${name}/ holds files its manifest does not list: ${extra.join(', ')}`);
  return Object.fromEntries(
    files.map((file) => {
      const expected = manifest[file]!;
      if (!existsSync(join(folder, file))) fail(`${name}/${file} is missing.`);
      const text = readFileSync(join(folder, file), 'utf8');
      const lines = toLines(text);
      if (lines.length === 0 && file !== openUnionsFile) fail(`${name}/${file} is empty.`);
      if (lines.length !== expected.lines || digest(text) !== expected.sha256) {
        fail(`${name}/${file} does not match its manifest (sha256 and line count); it was truncated or edited.`);
      }
      return [file, lines];
    }),
  );
}

const { values } = parseArgs({
  options: { update: { type: 'boolean', default: false }, root: { type: 'string' }, out: { type: 'string' } },
});

if (values.update) {
  const out = resolve(values.out ?? dir);
  const contract = readContract(resolve(values.root ?? root));
  writeSnapshot(out, contract);
  console.log(`contract: wrote ${Object.keys(contract).length} files to ${out}`);
  process.exit(0);
}

const current = readContract(root);
const stale = diffContracts(snapshotIn(dir) ?? {}, current);
if (stale.length > 0) {
  const shown = stale.filter((change) => change.file !== shapesFile);
  fail(
    [
      'contract/ does not match the sources:',
      shown.length > 0 ? formatChanges(shown) : `  only ${shapesFile} (the structure behind api.txt) differs`,
      'Run `pnpm contract --update` and commit contract/ with the change; `pnpm contract` then checks the version',
      'step against the last release (a changed token value also needs a CHANGELOG line).',
    ].join('\n'),
  );
}

verifiedSnapshot(dir, 'contract');

const version = (JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { version: string }).version;
const next = parseVersion(version) ?? fail(`package.json version "${version}" is not x.y.z`);
const history = join(dir, 'history');
const released = existsSync(history) ? readdirSync(history) : [];
const previous =
  previousRelease(released, next) ??
  fail(
    `contract/history/ holds no released snapshot at or below ${version}. For a tag cut before the promise,\n` +
      'extract it from a read-only worktree of the tag:\n' +
      '  git worktree add --detach <dir> <tag> && (cd <dir> && pnpm install --frozen-lockfile --offline)\n' +
      '  pnpm contract --update --root <dir> --out contract/history/<tag> && git worktree remove --force <dir>',
  );
const before = verifiedSnapshot(join(history, previous), `contract/history/${previous}`);
const missing = Object.keys(current).filter((file) => !(file in before) && !introduced.has(file));
if (missing.length > 0) fail(`contract/history/${previous}/ lacks ${missing.join(', ')}; extract it again.`);

const changelog = changelogSection(readFileSync(join(root, 'CHANGELOG.md'), 'utf8'), version);
// A pinned dependency bump is not breaking by itself when the CHANGELOG names it under "Dependency";
// `pnpm check` type-checks contract/usage.tsx before this step, and changed types it brings still count.
const waived = new Set(
  namedDependencies(changedDependencies(diffContracts(before, current)), changelog).map((name) => `dependency ${name}`),
);
const { required, changes, verdicts } = releaseBump(before, current, before[shapesFile], waived);
const formatVerdicts = (list: Verdict[]) => list.map(({ key, bump, reason }) => `    ${bump}: ${key} (${reason})`).join('\n');
const actual = bumpBetween(parseVersion(previous)!, next);
if (!bumpAllows(actual, required)) {
  fail(
    [
      `version ${version} is a ${actual} step from ${previous}, but the contract changes since ${previous} need a ${required} release:`,
      formatChanges(changes),
      ...(verdicts.length > 0 ? ['  changed api.txt lines, classified:', formatVerdicts(verdicts)] : []),
    ].join('\n'),
  );
}

const unnamed = unmentioned(changedValues(changes), changelog);
if (unnamed.length > 0) {
  fail(`token values changed since ${previous}; name each in the "## ${version}" CHANGELOG entry: ${unnamed.join(', ')}`);
}
console.log(`contract: in sync; ${version} (${actual} from ${previous}) covers a ${required} contract change.`);
