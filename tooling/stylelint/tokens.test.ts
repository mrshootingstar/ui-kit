// @vitest-environment node
import stylelint from 'stylelint';
import { describe, expect, it } from 'vitest';
import tokens from './tokens.js';

async function problems(code: string, allowPrefixes?: string[]) {
  const config = allowPrefixes ? { ...tokens, rules: { ...tokens.rules, 'kit/token-prefix': [true, { allowPrefixes }] } } : tokens;
  const { results } = await stylelint.lint({ code, config });
  return results[0]!.warnings.map((warning) => warning.rule);
}

describe('ui-kit-tooling/stylelint/tokens', () => {
  it('passes token-only CSS', async () => {
    const code = `
      .card { color: var(--kit-sys-color-on-surface); background: transparent; border-color: currentcolor; }
      .card { padding: var(--kit-sys-space-4) 0; font-size: var(--kit-sys-type-body-medium-size); font-weight: inherit; }
      .card { transition: opacity var(--kit-ref-motion-duration-short) var(--kit-ref-motion-easing-standard); }`;
    expect(await problems(code)).toEqual([]);
  });

  it('passes a project prefix it allows', async () => {
    expect(await problems('.mark { color: var(--app-water); }', ['--app-'])).toEqual([]);
  });

  it('allows a self-hosted face declared by name and weight range inside @font-face', async () => {
    const code = `@font-face { font-family: "Example Sans"; font-weight: 100 900; font-style: normal; src: url("./example.woff2") format("woff2"); }`;
    expect(await problems(code)).toEqual([]);
  });

  it.each([
    ['.a { color: #fff; }', 'color-no-hex'],
    ['.a { color: red; }', 'color-named'],
    ['.a { color: oklch(0.5 0.1 200); }', 'function-disallowed-list'],
    ['.a { padding: 8px; }', 'unit-disallowed-list'],
    ['.a { inline-size: 2rem; }', 'unit-disallowed-list'],
    ['.a { transition-duration: 200ms; }', 'unit-disallowed-list'],
    ['.a { transition-timing-function: cubic-bezier(0.2, 0, 0, 1); }', 'function-disallowed-list'],
    ['.a { font-family: Georgia, serif; }', 'kit/font-tokens'],
    ['.a { font-weight: 700; }', 'kit/font-tokens'],
    ['@font-face { font-family: Face; } .a { font-size: 1rem; }', 'kit/font-tokens'],
    ['.a { color: var(--app-water); }', 'kit/token-prefix'],
  ])('fails %s', async (code, rule) => {
    expect(await problems(code)).toContain(rule);
  });
});
