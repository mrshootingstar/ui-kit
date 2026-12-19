// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

type Token = { $value: string };
type Group = Record<string, Token>;

const root = join(import.meta.dirname, '..');
const readme = readFileSync(join(root, 'README.md'), 'utf8');
const sys = (JSON.parse(readFileSync(join(root, 'tokens', 'sys.json'), 'utf8')) as { sys: { typescale: Record<string, Group>; space: Group } }).sys;
const ref = (JSON.parse(readFileSync(join(root, 'tokens', 'ref.json'), 'utf8')) as { ref: { space: Group } }).ref;

/** The rows of the first table under a README heading, as trimmed cells, without the header and rule. */
function table(heading: string) {
  const section = readme.split(`\n### ${heading}\n`)[1]!.split('\n### ')[0]!;
  return section
    .split('\n')
    .filter((line) => line.startsWith('| '))
    .slice(2)
    .map((line) => line.slice(1, -1).split('|').map((cell) => cell.trim()));
}

const px = (rem: string) => (rem === '0' ? '0' : `${Number.parseFloat(rem) * 16}px`);
const weights: Record<string, string> = { '{ref.weight.regular}': 'regular (400)', '{ref.weight.medium}': 'medium (500)' };

describe('README token tables', () => {
  it('lists every type role with the size, leading, weight and face of tokens/sys.json', () => {
    const expected = Object.entries(sys.typescale).map(([role, tokens]) => [
      `\`${role}\``,
      px(tokens.size!.$value),
      px(tokens['line-height']!.$value),
      weights[tokens.weight!.$value],
      tokens.font!.$value.includes('brand') ? 'brand' : 'plain',
      `\`--kit-sys-typescale-${role}-*\``,
    ]);
    expect(table('Type roles')).toEqual(expected);
  });

  it('lists every space token with its rem and px value', () => {
    const expected = Object.keys(sys.space)
      .sort((a, b) => Number(a) - Number(b))
      .map((step) => {
        expect(sys.space[step]!.$value).toBe(`{ref.space.${step}}`);
        const value = ref.space[step]!.$value;
        return [`\`--kit-sys-space-${step}\``, value, px(value)];
      });
    expect(table('Spacing').map((row) => row.slice(0, 3))).toEqual(expected);
  });

  it('names the tokens for label to object (4px), between rows (16px) and between sections (24px)', () => {
    const use = (step: string) => table('Spacing').find((row) => row[0] === `\`--kit-sys-space-${step}\``)!;
    expect(use('050')[2]).toBe('4px');
    expect(use('050')[3]).toMatch(/^label to its object/);
    expect(use('200')[2]).toBe('16px');
    expect(use('200')[3]).toMatch(/^between rows/);
    expect(use('300')[2]).toBe('24px');
    expect(use('300')[3]).toMatch(/^between sections/);
  });
});
