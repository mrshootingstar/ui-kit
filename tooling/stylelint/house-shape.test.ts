// @vitest-environment node
import { join } from 'node:path';
import stylelint from 'stylelint';
import { describe, expect, it } from 'vitest';

const config = {
  plugins: [join(import.meta.dirname, 'house-shape.js')],
  rules: { 'kit/house-shape': true },
};

async function problems(code: string) {
  const { results } = await stylelint.lint({ code, config });
  return results[0]!.warnings.map((warning) => warning.text);
}

describe('kit/house-shape', () => {
  it('accepts the house corner, the bar and the named round anatomy', async () => {
    const code = `
      :root { --kit-ref-shape-house: 4px; --kit-sys-shape-corner: var(--kit-ref-shape-house); }
      :root { --kit-sys-shape-round-radio: var(--kit-ref-shape-full); }
      :root { --kit-comp-chip-shape: var(--kit-sys-shape-corner); --kit-comp-bar-shape: var(--kit-sys-shape-bar); }
      :root { --kit-comp-spinner-progress-dot-shape: var(--kit-sys-shape-round-progress-dot); }
      :root { --kit-comp-radio-shape: var(--kit-sys-shape-round-radio); --kit-comp-switch-handle-shape: var(--kit-sys-shape-corner); }
      .kit-chip { border-radius: var(--kit-comp-chip-shape); }`;
    expect(await problems(code)).toEqual([]);
  });

  it('accepts the tile corner on the card shape only', async () => {
    const code = `
      :root { --kit-ref-shape-tile: 12px; --kit-sys-shape-tile: var(--kit-ref-shape-tile); }
      .tile { --kit-comp-card-shape: var(--kit-sys-shape-tile); }`;
    expect(await problems(code)).toEqual([]);
  });

  it('accepts the field corner as the house corner or the bar, on the filled-field shapes only', async () => {
    const code = `
      :root { --kit-sys-shape-field: var(--kit-sys-shape-corner); }
      .square { --kit-sys-shape-field: var(--kit-sys-shape-bar); }
      :root { --kit-comp-text-field-shape: var(--kit-sys-shape-field); --kit-comp-search-field-shape: var(--kit-sys-shape-field); }
      :root { --kit-comp-select-menu-shape: var(--kit-sys-shape-field); --kit-comp-text-field-shape: var(--kit-sys-shape-bar); }`;
    expect(await problems(code)).toEqual([]);
  });

  it.each([
    [':root { --kit-sys-shape-field: var(--kit-ref-shape-full); }'],
    [':root { --kit-sys-shape-field: 0; }'],
    [':root { --kit-sys-shape-field: var(--kit-sys-shape-tile); }'],
    [':root { --kit-comp-button-shape: var(--kit-sys-shape-field); }'],
    [':root { --kit-comp-chip-shape: var(--kit-sys-shape-field); }'],
    [':root { --kit-comp-card-shape: var(--kit-sys-shape-field); }'],
    [':root { --kit-ref-shape-house: 8px; }'],
    [':root { --kit-sys-shape-corner: var(--kit-ref-shape-full); }'],
    [':root { --kit-sys-shape-round-button: var(--kit-ref-shape-full); }'],
    [':root { --kit-sys-shape-pill: 9999px; }'],
    [':root { --kit-comp-button-shape: var(--kit-sys-shape-round-avatar-x); }'],
    [':root { --kit-comp-button-shape: 12px; }'],
    ['.kit-button { border-radius: 4px; }'],
    [':root { --kit-comp-button-shape: var(--kit-sys-shape-round-radio); }'],
    [':root { --kit-comp-avatar-shape: var(--kit-sys-shape-round-radio); }'],
    [':root { --kit-comp-spinner-shape: var(--kit-sys-shape-round-progress-dot); }'],
    [':root { --kit-comp-chip-avatar-shape: var(--kit-sys-shape-round-switch); }'],
    ['.kit-button { border-top-left-radius: var(--kit-sys-shape-corner); }'],
    [':root { --kit-comp-button-shape: var(--kit-sys-shape-tile); }'],
    [':root { --kit-comp-card-badge-shape: var(--kit-sys-shape-tile); }'],
    [':root { --kit-ref-shape-tile: 9999px; }'],
    [':root { --kit-sys-shape-tile: var(--kit-ref-shape-full); }'],
  ])('rejects %s', async (code) => {
    expect(await problems(code)).toHaveLength(1);
  });

  it('takes the house corner as an option', async () => {
    const code = ':root { --kit-ref-shape-house: 8px; }';
    expect(await problems(code)).toHaveLength(1);
    const { results } = await stylelint.lint({
      code,
      config: { ...config, rules: { 'kit/house-shape': [true, { corner: '8px' }] } },
    });
    expect(results[0]!.warnings).toEqual([]);
  });

  it('takes the tile corner as an option', async () => {
    const code = ':root { --kit-ref-shape-tile: 16px; }';
    expect(await problems(code)).toHaveLength(1);
    const { results } = await stylelint.lint({
      code,
      config: { ...config, rules: { 'kit/house-shape': [true, { tile: '16px' }] } },
    });
    expect(results[0]!.warnings).toEqual([]);
  });
});
