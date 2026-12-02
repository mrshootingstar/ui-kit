// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  bumpAllows,
  bumpBetween,
  changedDependencies,
  changedValues,
  changelogSection,
  diffContracts,
  namedDependencies,
  parseVersion,
  previousRelease,
  requiredBump,
  unmentioned,
} from './contract-compare.ts';
import ts from 'typescript';
import { componentContract, cssHooks, tokenValues, type ValuesOf } from './contract-extract.ts';

const v = (text: string) => parseVersion(text)!;

describe('diffContracts and requiredBump', () => {
  const before = {
    'api.txt': ['Button.d.ts#Button\tfunction Button(props: ButtonProps)', 'Button.d.ts#ButtonVariant\t"filled"'],
    'token-values.txt': ['--kit-sys-color-primary @ :root\t#111', '--kit-sys-color-primary @ [data-mode="dark"]\t#eee'],
  };

  it('needs nothing when the contract is unchanged', () => {
    expect(requiredBump(diffContracts(before, structuredClone(before)))).toBe('none');
  });

  it('needs a minor release for a wholly new declaration', () => {
    const after = { ...before, 'api.txt': [...before['api.txt'], 'Chip.d.ts#Chip\tfunction Chip()'] };
    const changes = diffContracts(before, after);
    expect(changes).toEqual([{ file: 'api.txt', added: ['Chip.d.ts#Chip\tfunction Chip()'], removed: [], changed: [] }]);
    expect(requiredBump(changes)).toBe('minor');
  });

  it('needs a major release for a changed declaration, a removal or a removed file', () => {
    const changed = { ...before, 'api.txt': ['Button.d.ts#Button\tfunction Button(props: ButtonProps)', 'Button.d.ts#ButtonVariant\t"filled" | "tonal"'] };
    expect(requiredBump(diffContracts(before, changed))).toBe('major');
    expect(requiredBump(diffContracts(before, { ...before, 'token-values.txt': [] }))).toBe('major');
    expect(requiredBump(diffContracts(before, { 'api.txt': before['api.txt'] }))).toBe('major');
  });

  it('lets a token value change in a patch, and names it for the CHANGELOG', () => {
    const swapped = ['--kit-sys-color-primary @ :root\t#eee', '--kit-sys-color-primary @ [data-mode="dark"]\t#111'];
    const changes = diffContracts(before, { ...before, 'token-values.txt': swapped });
    expect(requiredBump(changes)).toBe('patch');
    expect(changedValues(changes)).toEqual(['--kit-sys-color-primary']);
  });
});

describe('pinned dependencies', () => {
  const before = { 'package.txt': ['dependency react-aria-components\t1.22.1'] };
  const after = { 'package.txt': ['dependency react-aria-components\t1.23.0'] };

  it('counts a pin change as breaking unless the CHANGELOG names it under "Dependency"', () => {
    const changes = diffContracts(before, after);
    expect(changedDependencies(changes)).toEqual(['react-aria-components']);
    expect(requiredBump(changes)).toBe('major');
    const named = namedDependencies(['react-aria-components'], '- Dependency: react-aria-components 1.23.0.');
    expect(named).toEqual(['react-aria-components']);
    expect(requiredBump(changes, new Set(named.map((name) => `dependency ${name}`)))).toBe('patch');
    expect(namedDependencies(['react-aria-components'], '- Bumped react-aria-components.')).toEqual([]);
  });
});

describe('CHANGELOG', () => {
  const changelog = '# Changelog\n\n## 0.3.1\n\n- Darker `--kit-sys-color-primary`.\n\n## 0.3.0\n\n- `--kit-sys-color-error`\n';

  it('reads one version section and lists the changed keys it does not name', () => {
    const section = changelogSection(changelog, '0.3.1');
    expect(unmentioned(['--kit-sys-color-primary', '--kit-sys-color-error'], section)).toEqual(['--kit-sys-color-error']);
    expect(changelogSection(changelog, '9.9.9')).toBe('');
  });
});

describe('version steps', () => {
  it('reads the step between two versions; 0.x majors only on the first number', () => {
    expect(bumpBetween(v('0.3.0'), v('0.3.1'))).toBe('patch');
    expect(bumpBetween(v('0.3.1'), v('0.4.0'))).toBe('minor');
    expect(bumpBetween(v('0.4.0'), v('1.0.0'))).toBe('major');
    expect(bumpBetween(v('0.3.0'), v('0.3.0'))).toBe('none');
    expect(bumpBetween(v('0.3.1'), v('0.3.0'))).toBe('backwards');
  });

  it('refuses a step smaller than the contract change needs', () => {
    expect(bumpAllows('minor', 'major')).toBe(false);
    expect(bumpAllows('patch', 'minor')).toBe(false);
    expect(bumpAllows('none', 'patch')).toBe(false);
    expect(bumpAllows('backwards', 'none')).toBe(false);
    expect(bumpAllows('major', 'major')).toBe(true);
    expect(bumpAllows('minor', 'minor')).toBe(true);
    expect(bumpAllows('patch', 'none')).toBe(true);
  });

  it('compares against the latest released snapshot at or below the version being prepared', () => {
    expect(previousRelease(['v0.2.0', 'v0.3.0', 'v1.0.0', 'README.md'], v('0.3.1'))).toBe('v0.3.0');
    expect(previousRelease(['v0.3.0'], v('0.3.0'))).toBe('v0.3.0');
    expect(previousRelease(['v1.0.0'], v('0.3.1'))).toBeUndefined();
  });
});

describe('contract extraction', () => {
  it('lists token values in order, and the hooks and classes an owner styles', () => {
    const css = `/* .kit-commented [data-ignored] --kit-sys-ignored: 0; */
      :root { --kit-sys-color-primary: red; --other: 1px; }
      [data-mode="dark"] { --kit-sys-color-primary: blue; }
      .kit-button[data-pressed] { color: var(--kit-comp-button-label); }`;
    expect(tokenValues(`@layer kit { ${css} }`)).toEqual([
      '--kit-sys-color-primary @ :root\tred',
      '--kit-sys-color-primary @ [data-mode="dark"]\tblue',
    ]);
    expect(cssHooks('Button', css)).toEqual({
      hooks: ['Button styles data-mode', 'Button styles data-mode="dark"', 'Button styles data-pressed'],
      classes: ['kit-button'],
    });
  });

  it('lists the data attributes with their values, kit classes and prop defaults of a component', () => {
    const text = `export function Chip({ variant = 'assist', size = 2 }: Props) {
      const { tone = 'neutral' } = props;
      return <span className={cx('kit-chip', className)} data-variant={variant} data-size={size} data-kind="chip" />;
    }`;
    const source = ts.createSourceFile('Chip.tsx', text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const valuesOf: ValuesOf = (expression) => (expression.getText() === 'variant' ? ['assist', 'filter'] : undefined);
    expect(componentContract('Chip', source, valuesOf)).toEqual({
      hooks: [
        'Chip emits data-kind="chip"',
        'Chip emits data-size={size}',
        'Chip emits data-variant',
        'Chip emits data-variant="assist"',
        'Chip emits data-variant="filter"',
      ],
      classes: ['kit-chip'],
      defaults: ['Chip.size\t2', "Chip.tone\t'neutral'", "Chip.variant\t'assist'"],
    });
  });

  it('lists the defaults of compound component parts under their public names', () => {
    const text = `function GridRoot({ gap = 'normal' }: Props) { return null; }
      function GridItem({ span = 12 }: ItemProps) { return null; }
      function Helper({ hidden = true }: HelperProps) { return null; }
      export const Grid = Object.assign(GridRoot, { Item: GridItem });`;
    const source = ts.createSourceFile('Grid.tsx', text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    expect(componentContract('Grid', source, () => undefined).defaults).toEqual(['Grid.Item.span\t12', "Grid.gap\t'normal'"]);
  });
});
