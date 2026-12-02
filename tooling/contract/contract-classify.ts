/**
 * Which changed api.txt lines a minor release may carry (AGENTS.md, "Versioning and compatibility"). It fails
 * closed: a changed line is a minor only when its structure (contract-shapes.ts) proves one of
 *   1. optional properties added to a component's input props, every existing member unchanged, or
 *   2. members added to a string-literal union the previous release recorded as open;
 * a declaration whose text changed only because one of its components' props grew that way follows it.
 * Everything else, and any line without valid structure on both sides, is a major.
 */
import { z } from 'zod';
import { diffContracts, requiredBump, type Bump, type Change, type Contract } from './contract-compare.ts';

const member = z.strictObject({ name: z.string(), optional: z.boolean(), readonly: z.boolean(), type: z.string() });
const typeShape = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('object'),
    parameters: z.string(),
    plain: z.boolean(),
    props: z.boolean(),
    members: z.array(member),
    signatures: z.array(z.string()),
  }),
  z.strictObject({ kind: z.literal('union'), parameters: z.string(), literals: z.array(z.string()) }),
  z.strictObject({ kind: z.literal('other'), parameters: z.string(), text: z.string() }),
]);
const shape = z.strictObject({
  declaration: z.string().min(1),
  value: z.strictObject({ parameters: z.string(), text: z.string(), components: z.array(z.string()) }).optional(),
  type: typeShape.optional(),
});

export type Shape = z.infer<typeof shape>;
export type TypeShape = z.infer<typeof typeShape>;
export type Verdict = { key: string; bump: 'minor' | 'major'; reason: string };
/** One side of the comparison: api.txt lines, api-shapes.txt lines (undefined when the snapshot has none), open unions. */
export type Side = { api: string[]; shapes: string[] | undefined; openUnions: string[] };

const split = (line: string): [string, string] => {
  const tab = line.indexOf('\t');
  return tab < 0 ? [line, ''] : [line.slice(0, tab), line.slice(tab + 1)];
};

/** api-shapes.txt as a map, or undefined when any line is malformed: then no line of that snapshot is trusted. */
export function parseShapes(lines: string[] | undefined): Map<string, Shape> | undefined {
  if (!lines) return undefined;
  const shapes = new Map<string, Shape>();
  for (const line of lines) {
    const [key, json] = split(line);
    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      return undefined;
    }
    const result = shape.safeParse(parsed);
    if (!result.success || shapes.has(key)) return undefined;
    shapes.set(key, result.data);
  }
  return shapes;
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const withoutProps = (type: TypeShape | undefined) => (type?.kind === 'object' ? { ...type, props: undefined } : type);
const valueOf = (value: Shape['value']) => value && { parameters: value.parameters, text: value.text };

function optionalPropsAdded(before: TypeShape | undefined, after: TypeShape | undefined): string | undefined {
  if (before?.kind !== 'object' || after?.kind !== 'object') return undefined;
  if (!before.props || !after.props || !before.plain || !after.plain || before.members.length === 0) return undefined;
  if (before.parameters !== after.parameters || !same(before.signatures, after.signatures)) return undefined;
  const now = new Map(after.members.map((entry) => [entry.name, entry]));
  if (!before.members.every((entry) => same(entry, now.get(entry.name)))) return undefined;
  const names = new Set(before.members.map((entry) => entry.name));
  const added = after.members.filter((entry) => !names.has(entry.name));
  return added.length > 0 && added.every((entry) => entry.optional) ? added.map((entry) => entry.name).join(', ') : undefined;
}

function openUnionGrew(declaration: string, open: ReadonlySet<string>, before: TypeShape | undefined, after: TypeShape | undefined): string | undefined {
  if (!open.has(declaration) || before?.kind !== 'union' || after?.kind !== 'union') return undefined;
  if (before.parameters !== after.parameters) return undefined;
  const added = after.literals.filter((literal) => !before.literals.includes(literal));
  return before.literals.every((literal) => after.literals.includes(literal)) && added.length > 0 ? added.join(', ') : undefined;
}

/** A verdict for every api.txt key on both sides whose line or structure changed; removed and added keys are left to the diff. */
export function classifyApi(before: Side, after: Side): Verdict[] {
  const oldLines = new Map(before.api.map(split));
  const newLines = new Map(after.api.map(split));
  const oldShapes = parseShapes(before.shapes);
  const newShapes = parseShapes(after.shapes);
  const open = new Set(before.openUnions);
  const affected = [...newLines.keys()].filter(
    (key) => {
      if (!oldLines.has(key)) return false;
      if (oldLines.get(key) !== newLines.get(key)) return true;
      const was = oldShapes?.get(key);
      const now = newShapes?.get(key);
      // Structure changed behind unchanged text; with no previous structure only the text can tell.
      return was !== undefined && now !== undefined && !same(was, now);
    },
  );

  const verdicts = new Map<string, Verdict>();
  const unexplained: string[] = [];
  const minorProps = new Set<string>();
  for (const key of affected) {
    const was = oldShapes?.get(key);
    const now = newShapes?.get(key);
    const major = (reason: string) => verdicts.set(key, { key, bump: 'major', reason });
    if (!was || !now) {
      major('no valid structure metadata on both sides');
      continue;
    }
    if (was.declaration !== now.declaration) {
      major('now resolves to another declaration');
      continue;
    }
    if (!same(valueOf(was.value), valueOf(now.value))) {
      major('value or signature changed');
      continue;
    }
    if (same(withoutProps(was.type), withoutProps(now.type))) {
      if (oldLines.get(key) !== newLines.get(key)) unexplained.push(key);
      continue;
    }
    const props = optionalPropsAdded(was.type, now.type);
    if (props) {
      minorProps.add(now.declaration);
      verdicts.set(key, { key, bump: 'minor', reason: `optional props added: ${props}` });
      continue;
    }
    const literals = openUnionGrew(now.declaration, open, was.type, now.type);
    if (literals) verdicts.set(key, { key, bump: 'minor', reason: `open union grew: ${literals}` });
    else major('type changed beyond an optional props addition or open union growth');
  }
  for (const key of unexplained) {
    const cause = newShapes!.get(key)!.value?.components.filter((props) => minorProps.has(props)) ?? [];
    verdicts.set(
      key,
      cause.length > 0
        ? { key, bump: 'minor', reason: `follows the optional props added to ${cause.join(', ')}` }
        : { key, bump: 'major', reason: 'text changed with no classified cause' },
    );
  }
  return [...verdicts.values()].sort((a, b) => a.key.localeCompare(b.key));
}

export const shapesFile = 'api-shapes.txt';
export const openUnionsFile = 'open-unions.txt';

/**
 * The release a contract change needs, from the previous release's snapshot to the current one. `previousShapes`
 * is the previous release's api-shapes.txt (undefined when it has none: every changed line is then a major); `waived` holds keys the CHANGELOG excuses.
 */
export function releaseBump(
  before: Contract,
  current: Contract,
  previousShapes: string[] | undefined,
  waived: ReadonlySet<string> = new Set(),
): { required: Bump; changes: Change[]; verdicts: Verdict[] } {
  const verdicts = classifyApi(
    { api: before['api.txt'] ?? [], shapes: previousShapes, openUnions: before[openUnionsFile] ?? [] },
    { api: current['api.txt'] ?? [], shapes: current[shapesFile], openUnions: current[openUnionsFile] ?? [] },
  );
  const withoutShapes = (contract: Contract) => Object.fromEntries(Object.entries(contract).filter(([file]) => file !== shapesFile));
  const changes = diffContracts(withoutShapes(before), withoutShapes(current));
  return { required: requiredBump(changes, waived, verdicts), changes, verdicts };
}
