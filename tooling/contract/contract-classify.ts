/**
 * Which changed api.txt lines a minor release may carry (AGENTS.md, "Versioning and compatibility"). It fails
 * closed: a changed line is a minor only when its structure (contract-shapes.ts) proves one of
 *   1. optional properties added to a plain object type, every existing member unchanged (also when the type is a
 *      literal intersected with unchanged named types, such as a union of naming props, compared as text), or
 *   2. members added to a string-literal union, every existing member kept, including a value typed as an array of
 *      one (written out, or through an alias whose own structure is that union);
 * a declaration whose text changed only because one of its components' props grew that way follows it. A removed
 * declaration the .d.ts never exported (or an empty `export {};`) is not a change by itself: what used it shows on
 * the exported lines.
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
/** One side of the comparison: api.txt lines and api-shapes.txt lines (undefined when the snapshot has none). */
export type Side = { api: string[]; shapes: string[] | undefined };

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
  if (!before.plain || !after.plain || before.members.length === 0) return undefined;
  if (before.parameters !== after.parameters || !same(before.signatures, after.signatures)) return undefined;
  const now = new Map(after.members.map((entry) => [entry.name, entry]));
  if (!before.members.every((entry) => same(entry, now.get(entry.name)))) return undefined;
  const names = new Set(before.members.map((entry) => entry.name));
  const added = after.members.filter((entry) => !names.has(entry.name));
  return added.length > 0 && added.every((entry) => entry.optional) ? added.map((entry) => entry.name).join(', ') : undefined;
}

/** Splits text at `separator` where no bracket is open; `=>` is an arrow, not a closing angle. */
function topLevel(text: string, separator: string): string[] | undefined {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]!;
    if ('({[<'.includes(char)) depth += 1;
    else if (')}]'.includes(char) || (char === '>' && text[index - 1] !== '=')) depth -= 1;
    if (depth < 0) return undefined;
    if (depth === 0 && text.startsWith(separator, index)) {
      parts.push(text.slice(start, index));
      start = index + separator.length;
    }
  }
  if (depth !== 0) return undefined;
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter((part) => part !== '');
}

/** `{ members } & Named & Named`: the literal's member texts and the named types after it, or undefined. */
function literalAndNamed(text: string): { members: string[]; named: string } | undefined {
  const parts = topLevel(text, ' & ');
  if (!parts || parts.length < 2) return undefined;
  const [literal, ...named] = parts;
  if (!literal!.startsWith('{ ') || !literal!.endsWith(' }') || !named.every((part) => /^(?:import\("[^"]+"\)\.)?[A-Za-z_$][\w$.]*$/.test(part))) return undefined;
  const members = topLevel(literal!.slice(1, -1), ';');
  return members && { members, named: named.join(' & ') };
}

const memberName = (member: string) => topLevel(member, ':')?.[0];

/**
 * Rule 1 for a type the compiler leaves as text because a named part is a union (`{ … } & FieldNaming`): the
 * named parts are the same, every member of the literal is kept letter for letter, and only optional members are added.
 */
function optionalMembersAddedBeside(before: TypeShape | undefined, after: TypeShape | undefined): string | undefined {
  if (before?.kind !== 'other' || after?.kind !== 'other' || before.parameters !== after.parameters) return undefined;
  const was = literalAndNamed(before.text);
  const now = literalAndNamed(after.text);
  if (!was || !now || was.named !== now.named || was.members.length === 0) return undefined;
  if (!was.members.every((member) => now.members.includes(member))) return undefined;
  const added = now.members.filter((member) => !was.members.includes(member));
  const names = added.map(memberName);
  if (added.length === 0 || !names.every((name) => name?.endsWith('?') && !name.startsWith('readonly ') && !name.startsWith('['))) return undefined;
  return names.map((name) => name!.slice(0, -1)).join(', ');
}

function unionGrew(before: TypeShape | undefined, after: TypeShape | undefined): string | undefined {
  if (before?.kind !== 'union' || after?.kind !== 'union') return undefined;
  if (before.parameters !== after.parameters) return undefined;
  const added = after.literals.filter((literal) => !before.literals.includes(literal));
  return before.literals.every((literal) => after.literals.includes(literal)) && added.length > 0 ? added.join(', ') : undefined;
}

const literalList = /^\((?:"[^"\\]*" \| )*"[^"\\]*"\)\[\]$|^"[^"\\]*"\[\]$/;
const aliasList = /^(?:import\("\.\/([\w./-]+)"\)\.)?(\w+)\[\]$/;

/** The members of a value typed as a string-literal array, or undefined when it is anything else. */
function listLiterals(value: Shape['value'], declaration: string, shapes: Map<string, Shape> | undefined): string[] | undefined {
  if (!value || value.parameters !== '') return undefined;
  if (literalList.test(value.text)) return [...value.text.matchAll(/"([^"\\]*)"/g)].map((match) => match[1]!);
  const [, module, alias] = aliasList.exec(value.text) ?? [];
  const file = declaration.slice(0, declaration.indexOf('#'));
  const sameFile = module === undefined || file === `${module}.d.ts` || file.endsWith(`/${module}.d.ts`);
  const type = alias && sameFile ? shapes?.get(`${file}#${alias}`)?.type : undefined;
  return type?.kind === 'union' && type.parameters === '' ? type.literals : undefined;
}

function listGrew(was: Shape, now: Shape, oldShapes: Map<string, Shape>, newShapes: Map<string, Shape>): string | undefined {
  if (!same(was.value?.components, now.value?.components) || !same(was.type, now.type)) return undefined;
  const before = listLiterals(was.value, was.declaration, oldShapes);
  const after = listLiterals(now.value, now.declaration, newShapes);
  if (!before || !after || !before.every((literal) => after.includes(literal))) return undefined;
  return after.filter((literal) => !before.includes(literal)).join(', ') || 'none (same members, written another way)';
}

/** A verdict for every api.txt key on both sides whose line or structure changed; removed and added keys are left to the diff. */
/** TypeScript prints a type `import("…").Name` or plain `Name` depending on what else is in scope; both mean the same. */
const unqualified = (text: string) => text.replace(/import\("[^"]*"\)\./g, '');

export function classifyApi(before: Side, after: Side): Verdict[] {
  const oldLines = new Map(before.api.map(split));
  const newLines = new Map(after.api.map(split));
  const oldShapes = parseShapes(before.shapes);
  const newShapes = parseShapes(after.shapes);
  const affected = [...newLines.keys()].filter(
    (key) => {
      if (!oldLines.has(key)) return false;
      if (unqualified(oldLines.get(key)!) !== unqualified(newLines.get(key)!)) return true;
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
      const listed = listGrew(was, now, oldShapes!, newShapes!);
      if (listed) verdicts.set(key, { key, bump: 'minor', reason: `list union grew: ${listed}` });
      else major('value or signature changed');
      continue;
    }
    if (same(withoutProps(was.type), withoutProps(now.type))) {
      if (oldLines.get(key) !== newLines.get(key)) unexplained.push(key);
      continue;
    }
    const props = optionalPropsAdded(was.type, now.type) ?? optionalMembersAddedBeside(was.type, now.type);
    if (props) {
      minorProps.add(now.declaration);
      verdicts.set(key, { key, bump: 'minor', reason: `optional members added: ${props}` });
      continue;
    }
    const literals = unionGrew(was.type, now.type);
    if (literals) verdicts.set(key, { key, bump: 'minor', reason: `union grew: ${literals}` });
    else major('type changed beyond optional members or union members added');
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
/** 9.1.1–9.2.0 snapshots list the unions they called open; since 9.3.0 every string-literal union may grow in a minor. */
export const retiredOpenUnionsFile = 'open-unions.txt';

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
    { api: before['api.txt'] ?? [], shapes: previousShapes },
    { api: current['api.txt'] ?? [], shapes: current[shapesFile] },
  );
  const metadata = new Set([shapesFile, retiredOpenUnionsFile]);
  const withoutShapes = (contract: Contract) => Object.fromEntries(Object.entries(contract).filter(([file]) => !metadata.has(file)));
  const internal = (line: string) => {
    const text = line.slice(line.indexOf('\t') + 1);
    return !line.startsWith('entry ') && (!text.startsWith('export ') || text === 'export {};');
  };
  const changes = diffContracts(withoutShapes(before), withoutShapes(current))
    .map((change) =>
      change.file === 'api.txt'
        ? { ...change, removed: change.removed.filter((line) => !internal(line)), changed: change.changed.filter(({ before: was, after: now }) => unqualified(was) !== unqualified(now)) }
        : change,
    )
    .filter((change) => change.added.length + change.removed.length + change.changed.length > 0);
  return { required: requiredBump(changes, waived, verdicts), changes, verdicts };
}
