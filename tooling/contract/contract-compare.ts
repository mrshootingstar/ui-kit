/**
 * Pure rules of the compatibility promise: what changed in the public contract, and which release it needs.
 * A contract file is a list of lines; a line is `key` or `key<TAB>value`, and keys are unique per file.
 */

export type Contract = Record<string, string[]>;
export type Bump = 'none' | 'patch' | 'minor' | 'major';
export type Change = {
  file: string;
  added: string[];
  removed: string[];
  changed: { key: string; before: string; after: string }[];
};

/** Files whose values may change in a patch or minor, if the CHANGELOG names each changed key. */
export const valueFiles = new Set(['token-values.txt']);

const rank: Record<Bump, number> = { none: 0, patch: 1, minor: 2, major: 3 };
const keyOf = (line: string) => line.split('\t', 1)[0]!;
const byKey = (lines: string[] = []) => new Map(lines.map((line) => [keyOf(line), line]));

export function diffContracts(before: Contract, after: Contract): Change[] {
  const files = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort();
  return files
    .map((file) => {
      const old = byKey(before[file]);
      const now = byKey(after[file]);
      return {
        file,
        added: [...now.keys()].filter((key) => !old.has(key)).map((key) => now.get(key)!),
        removed: [...old.keys()].filter((key) => !now.has(key)).map((key) => old.get(key)!),
        changed: [...now.keys()]
          .filter((key) => old.has(key) && old.get(key) !== now.get(key))
          .map((key) => ({ key, before: old.get(key)!, after: now.get(key)! })),
      };
    })
    .filter((change) => change.added.length + change.removed.length + change.changed.length > 0);
}

/** Files whose every change is breaking: registering a union as open is itself a major, and so is unregistering it. */
export const registryFiles = new Set(['open-unions.txt']);

/**
 * A removal, a registry change, or a change to anything but a value file needs a major; an addition at least a
 * minor; a changed value, or a waived change (a dependency bump the CHANGELOG names), at least a patch. A changed
 * api.txt line is a minor only when its verdict (contract-classify.ts) says so; any major verdict is a major.
 */
export function requiredBump(
  changes: Change[],
  waived: ReadonlySet<string> = new Set(),
  verdicts: { key: string; bump: 'minor' | 'major' }[] = [],
): Bump {
  const minor = new Set(verdicts.filter((verdict) => verdict.bump === 'minor').map((verdict) => verdict.key));
  const classified = (change: Change, key: string) => change.file === 'api.txt' && minor.has(key);
  const breaking = (change: Change) =>
    change.removed.length > 0 ||
    (registryFiles.has(change.file) && change.added.length > 0) ||
    (!valueFiles.has(change.file) && change.changed.some(({ key }) => !waived.has(key) && !classified(change, key)));
  if (changes.some(breaking) || verdicts.some((verdict) => verdict.bump === 'major')) return 'major';
  if (changes.some((change) => change.added.length > 0 || change.changed.some(({ key }) => classified(change, key))) || minor.size > 0) return 'minor';
  if (changes.length > 0) return 'patch';
  return 'none';
}

/** Tokens (keys up to ` @ `) whose value changed; the CHANGELOG entry of the release must name each. */
export function changedValues(changes: Change[]): string[] {
  const tokens = changes
    .filter((change) => valueFiles.has(change.file))
    .flatMap((change) => change.changed.map(({ key }) => key.split(' @ ', 1)[0]!));
  return [...new Set(tokens)];
}

/** Exactly pinned dependencies (`dependency <name>` in package.txt) whose version changed. */
export function changedDependencies(changes: Change[]): string[] {
  return changes
    .filter((change) => change.file === 'package.txt')
    .flatMap((change) => change.changed.map(({ key }) => key))
    .filter((key) => key.startsWith('dependency '))
    .map((key) => key.slice('dependency '.length));
}

/** Dependencies a CHANGELOG section names on a line that says "Dependency". */
export function namedDependencies(names: string[], section: string): string[] {
  const lines = section.split('\n').filter((line) => /dependency/i.test(line));
  return names.filter((name) => lines.some((line) => line.includes(name)));
}

/** The text of the `## <version>` section of a CHANGELOG, up to the next `## ` heading. */
export function changelogSection(changelog: string, version: string): string {
  const lines = changelog.split('\n');
  const start = lines.findIndex((line) => line.trim() === `## ${version}`);
  if (start < 0) return '';
  const end = lines.findIndex((line, index) => index > start && line.startsWith('## '));
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n');
}

export function unmentioned(keys: string[], section: string): string[] {
  return keys.filter((key) => !section.includes(key));
}

type Version = [number, number, number];

export function parseVersion(text: string): Version | undefined {
  const match = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(text.trim());
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : undefined;
}

export function compareVersions(a: Version, b: Version): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

/** The bump from one version to the next; 0.x follows the same rules, so only the first number makes a major. */
export function bumpBetween(previous: Version, next: Version): Bump | 'backwards' {
  const order = compareVersions(next, previous);
  if (order < 0) return 'backwards';
  if (order === 0) return 'none';
  if (next[0] > previous[0]) return 'major';
  if (next[1] > previous[1]) return 'minor';
  return 'patch';
}

export function bumpAllows(actual: Bump | 'backwards', required: Bump): boolean {
  return actual !== 'backwards' && rank[actual] >= rank[required];
}

/** The latest released snapshot (named `vX.Y.Z`) at or below the version being prepared. */
export function previousRelease(snapshots: string[], current: Version): string | undefined {
  return snapshots
    .map((name) => ({ name, version: parseVersion(name) }))
    .filter((entry): entry is { name: string; version: Version } => entry.version !== undefined)
    .filter((entry) => compareVersions(entry.version, current) <= 0)
    .sort((a, b) => compareVersions(b.version, a.version))[0]?.name;
}

export function formatChanges(changes: Change[]): string {
  return changes
    .flatMap((change) => [
      `  ${change.file}`,
      ...change.removed.map((line) => `    - ${line}`),
      ...change.changed.flatMap(({ before, after }) => [`    - ${before}`, `    + ${after}`]),
      ...change.added.map((line) => `    + ${line}`),
    ])
    .join('\n');
}
