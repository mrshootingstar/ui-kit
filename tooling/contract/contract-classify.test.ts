// @vitest-environment node
/**
 * Planted cases of the bump gate (additions are a minor at most, the owner's ruling of 2026-12-02): each builds a small kit before and after one
 * change, extracts both contracts with the real extractor, and asserts the release the gate demands.
 */
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { classifyApi, parseShapes, releaseBump, retiredOpenUnionsFile, shapesFile } from './contract-classify.ts';
import { bumpAllows, type Contract } from './contract-compare.ts';
import { readContract } from './contract-extract.ts';

const repo = join(import.meta.dirname, '..', '..');
const roots = new Map<Contract, string>();

/** A two-entry fixture kit (`.` and `./core`) whose components live in src/widgets.tsx. */
function kit(widgets: string): Contract {
  const root = mkdtempSync(join(tmpdir(), 'contract-fixture-'));
  const files: Record<string, string> = {
    'package.json': JSON.stringify({
      name: 'fixture',
      version: '1.0.0',
      exports: { '.': { types: './dist/types/index.d.ts' }, './core': { types: './dist/types/core.d.ts' } },
    }),
    'tsconfig.json': JSON.stringify({
      compilerOptions: { target: 'ES2022', lib: ['ES2023', 'DOM'], module: 'ESNext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, skipLibCheck: true, noEmit: true, types: [] },
      include: ['src'],
    }),
    'vite.config.ts': 'export default {};\n',
    'src/styles.css': '',
    'tokens/presets/plain.json': '{}',
    'src/index.ts': "export * from './widgets';\n",
    'src/core.ts': "export { Group, Widget, type GroupProps, type ItemProps, type WidgetProps } from './widgets';\n",
    'src/widgets.tsx': widgets,
  };
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  symlinkSync(join(repo, 'node_modules'), join(root, 'node_modules'), 'dir');
  const contract = readContract(root);
  roots.set(contract, root);
  return contract;
}

afterAll(() => roots.forEach((root) => rmSync(root, { recursive: true, force: true })));


const base = {
  tone: "export type Tone = 'calm' | 'loud';",
  size: "export type Size = 'small' | 'large';",
  inner: 'type Inner = { a: string };',
  widgetProps: `export type WidgetProps = {
  label: string;
  tone?: Tone;
  size?: Size;
  inner?: Inner;
  note?: string;
  readonly code?: string;
  onPick?: (id: string) => void;
};`,
  widget: 'export function Widget(props: WidgetProps): JSX.Element { return <span>{props.label}</span>; }',
  itemProps: 'export type ItemProps = { id: string; isBusy?: boolean };',
  options: 'export type Options = { name: string };',
  flags: "export type Flags = { [K in 'a' | 'b']?: boolean };",
  conditional: "export type Kind<T> = T extends string ? 'text' : 'other';",
  naming: "type Naming = { label: string; title?: undefined } | { label?: undefined; title: string };",
  noteProps: 'export type NoteProps = { rows?: number; onEdit?: (text: string) => void } & Naming;',
  note: 'export function Note({ rows }: NoteProps): JSX.Element { return <p>{rows}</p>; }',
  names: "const table = { a: 'x', b: 'y' } as const;\nexport type Name = keyof typeof table;\nexport const names = Object.keys(table) as Name[];",
};
const listed = (names: string) =>
  `export type Name = ${names.split(' ').map((name) => `'${name}'`).join(' | ')};\nconst table: Record<Name, string> = { ${names.split(' ').map((name) => `${name}: '${name}'`).join(', ')} };\nexport const names = Object.keys(table) as Name[];`;
type Parts = typeof base;

const source = (parts: Parts) => `import type { JSX } from 'react';
${Object.values(parts).join('\n')}
export type GroupProps = { label: string };
function GroupRoot(props: GroupProps): JSX.Element { return <ul aria-label={props.label} />; }
function Item(props: ItemProps): JSX.Element { return <li id={props.id} />; }
export const Group = Object.assign(GroupRoot, { Item });
export function Flagged(props: Flags): JSX.Element { return <b>{String(props.a)}</b>; }
`;

const before = kit(source(base));
const gate = (change: Partial<Parts>, from: Contract = before) => releaseBump(from, kit(source({ ...base, ...change })), from[shapesFile]);

describe('the gate demands a major for', () => {
  const cases: [string, Partial<Parts>][] = [
    ['an optional prop removed', { widgetProps: base.widgetProps.replace('  note?: string;\n', '') }],
    ['an optional prop made required', { widgetProps: base.widgetProps.replace('note?: string', 'note: string') }],
    ['an existing prop widened from string to string | number', { widgetProps: base.widgetProps.replace('note?: string', 'note?: string | number') }],
    ['a callback parameter widened', { widgetProps: base.widgetProps.replace('(id: string)', '(id: string | number)') }],
    ['a required prop added', { widgetProps: base.widgetProps.replace('label: string;', 'label: string;\n  extra: string;') }],
    ['a member removed from a union', { tone: "export type Tone = 'calm';" }],
    ['a member renamed in a union', { size: "export type Size = 'small' | 'big';" }],
    ['a changed mapped type, even one that only adds optional members to props', { flags: "export type Flags = { [K in 'a' | 'b' | 'c']?: boolean };" }],
    ['a changed conditional type', { conditional: "export type Kind<T> = T extends string ? 'text' : 'binary';" }],
    ['a readonly flip', { widgetProps: base.widgetProps.replace('readonly code?', 'code?') }],
    ['a referenced alias changed behind unchanged props text', { inner: 'type Inner = { a: string; b?: string };' }],
    ['an optional addition combined with a callback change', { widgetProps: base.widgetProps.replace('label: string;', 'label: string;\n  hint?: string;').replace('(id: string)', '(id: string, why: string)') }],
    ['an optional addition combined with a return change', {
      widgetProps: base.widgetProps.replace('label: string;', 'label: string;\n  hint?: string;'),
      widget: 'export function Widget(props: WidgetProps): JSX.Element | null { return props.label ? <span /> : null; }',
    }],
    ['a required member added to an object type no component takes', { options: 'export type Options = { name: string; age: number };' }],
    ['a name dropped while a derived list becomes an alias list', { names: listed('b c') }],
    ['a list of a union turned into a list of strings', { names: "const table: Record<string, string> = { a: 'x', b: 'y' };\nexport type Name = 'a' | 'b';\nexport const names = Object.keys(table);" }],
    ['a required member added beside a naming union', { noteProps: 'export type NoteProps = { rows?: number; onEdit?: (text: string) => void; size: number } & Naming;' }],
    ['a member changed beside a naming union', { noteProps: 'export type NoteProps = { rows?: number | string; onEdit?: (text: string) => void } & Naming;' }],
    ['a named part added beside a naming union', { noteProps: 'export type NoteProps = { rows?: number; onEdit?: (text: string) => void } & Naming & Options;' }],
    ['a component destructuring a new prop its props never gained', { note: 'export function Note({ rows, ...rest }: NoteProps & { grow?: boolean }): JSX.Element { return <p>{rows}{String(rest.grow)}</p>; }' }],
    ['a member removed beside a naming union', { noteProps: 'export type NoteProps = { rows?: number } & Naming;' }],
    ['a readonly optional member added beside a naming union', { noteProps: 'export type NoteProps = { rows?: number; onEdit?: (text: string) => void; readonly tag?: string } & Naming;' }],
  ];
  it.each(cases)('%s', (_, change) => {
    const { required, verdicts } = gate(change);
    expect(required).toBe('major');
    expect(verdicts.some(({ bump }) => bump === 'major')).toBe(true);
  });
});

describe('the gate also demands a major for', () => {
  it('an exported declaration removed', () => expect(gate({ options: '' }).required).toBe('major'));
  it('a name added to a list derived from an internal table, whose own text then changes', () => {
    const grown = "const table = { a: 'x', b: 'y', c: 'z' } as const;\nexport type Name = keyof typeof table;\nexport const names = Object.keys(table) as Name[];";
    expect(gate({ names: grown }).required).toBe('major');
  });
});

describe('the gate allows a minor, and refuses a patch, for', () => {
  it('optional props added to a component part, through every entry point', () => {
    const { required, verdicts } = gate({ itemProps: 'export type ItemProps = { id: string; isBusy?: boolean; isExpanded?: boolean; controls?: string };' });
    expect(required).toBe('minor');
    expect(bumpAllows('patch', required)).toBe(false);
    expect(verdicts.map(({ key, bump }) => [key, bump])).toEqual([
      ['entry . types exports ItemProps', 'minor'],
      ['entry ./core types exports ItemProps', 'minor'],
      ['widgets.d.ts#ItemProps', 'minor'],
    ]);
  });

  it.each([
    ['a member added to a union a prop takes', { tone: "export type Tone = 'calm' | 'loud' | 'soft';" }],
    ['a member added to another union', { size: "export type Size = 'small' | 'medium' | 'large';" }],
    ['an optional member added to an object type no component takes', { options: 'export type Options = { name: string; age?: number };' }],
    ['optional members added beside a naming union, the component destructuring them following', {
      noteProps: 'export type NoteProps = { rows?: number; onEdit?: (text: string) => void; grow?: boolean } & Naming;',
      note: 'export function Note({ rows, grow }: NoteProps): JSX.Element { return <p>{rows}{String(grow)}</p>; }',
    }],
    ['optional members added beside a naming union', { noteProps: 'export type NoteProps = { rows?: number; onEdit?: (text: string) => void; grow?: boolean; maxRows?: number } & Naming;' }],
    ['the derived list rewritten as an alias union with a name added, its internal table dropped', { names: listed('a b c') }],
  ] as [string, Partial<Parts>][])('%s', (_, change) => {
    const { required, verdicts } = gate(change);
    expect(required).toBe('minor');
    expect(bumpAllows('patch', required)).toBe(false);
    expect(verdicts.length).toBeGreaterThan(0);
    expect(verdicts.every(({ bump }) => bump === 'minor')).toBe(true);
  });

  it('a name added to an alias list later touches only the union', () => {
    const reshaped = kit(source({ ...base, names: listed('a b c') }));
    const { required, verdicts } = releaseBump(reshaped, kit(source({ ...base, names: listed('a b c d') })), reshaped[shapesFile]);
    expect(required).toBe('minor');
    expect(verdicts.every(({ key }) => key.endsWith('Name'))).toBe(true);
  });

  it('a line that only gains or loses an import("…") qualifier is unchanged', () => {
    const line = (type: string) => [`external lib Value\ttype: Day | ${type} | import("lib").Zoned`];
    const was: Contract = { 'api.txt': line('import("lib").DayTime') };
    const { required, verdicts } = releaseBump(was, { 'api.txt': line('DayTime') }, undefined);
    expect(required).toBe('none');
    expect(verdicts).toEqual([]);
  });

  it('a qualifier change beside a real change still demands a major', () => {
    const was: Contract = { 'api.txt': ['external lib Value\ttype: Day | import("lib").DayTime'] };
    expect(releaseBump(was, { 'api.txt': ['external lib Value\ttype: Day | DayTime | Week'] }, undefined).required).toBe('major');
  });

  it('a 9.1.1–9.2.0 snapshot that still lists open unions', () => {
    const old: Contract = { ...before, [retiredOpenUnionsFile]: [] };
    expect(releaseBump(old, before, old[shapesFile]).required).toBe('none');
  });
});

describe('classification metadata', () => {
  const grownProps = base.widgetProps.replace('label: string;', 'label: string;\n  hint?: string;');
  const grown = kit(source({ ...base, widgetProps: grownProps }));

  it('proves the optional addition from the stored structure', () => {
    expect(releaseBump(before, grown, before[shapesFile]).required).toBe('minor');
  });

  it('fails closed when the previous structure is missing, malformed or lacks a line', () => {
    expect(releaseBump(before, grown, undefined).required).toBe('major');
    expect(releaseBump(before, grown, [...before[shapesFile]!, 'widgets.d.ts#Extra\t{not json']).required).toBe('major');
    expect(releaseBump(before, grown, [...before[shapesFile]!, 'widgets.d.ts#Extra\t{"declaration":"x","kind":"what"}']).required).toBe('major');
    const lacking = before[shapesFile]!.filter((line) => !line.startsWith('widgets.d.ts#WidgetProps\t'));
    expect(releaseBump(before, grown, lacking).required).toBe('major');
    expect(releaseBump(before, grown, []).required).toBe('major');
    expect(parseShapes(['a\t{}'])).toBeUndefined();
  });

  it('counts every changed line as major against a snapshot from before the metadata', () => {
    const old = { ...before };
    delete old[shapesFile];
    expect(releaseBump(old, grown, old[shapesFile]).required).toBe('major');
    // Unchanged lines stay unchanged: only the metadata itself is new.
    const unchanged = { ...before };
    delete unchanged[shapesFile];
    expect(releaseBump(unchanged, before, unchanged[shapesFile]).required).toBe('none');
  });

  it('classifies a text-only change of a component only when its props grew', () => {
    const api = ['widgets.d.ts#Item\tdeclare function Item(props: ItemProps): JSX.Element;'];
    const renamed = ['widgets.d.ts#Item\tdeclare function Item(input: ItemProps): JSX.Element;'];
    const shapes = ['widgets.d.ts#Item\t{"declaration":"widgets.d.ts#Item","value":{"parameters":"","text":"(_: ItemProps) => JSX.Element","components":["widgets.d.ts#ItemProps"]}}'];
    expect(classifyApi({ api, shapes }, { api: renamed, shapes })).toEqual([
      { key: 'widgets.d.ts#Item', bump: 'major', reason: 'text changed with no classified cause' },
    ]);
  });
});
