// @vitest-environment node
import { join } from 'node:path';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const eslint = new ESLint({ cwd: join(import.meta.dirname, '..') });
const errors = async (file: string, code: string) => {
  const [result] = await eslint.lintText(code, { filePath: file });
  return result!.messages.map((message) => message.ruleId);
};

describe('platform access outside the adapters', () => {
  it('rejects DOM classes as values, DOM queries and focus moves in shipped code', async () => {
    const code = `export function bad(node: HTMLElement, from: unknown) {
      if (from instanceof HTMLElement && node.contains(from)) node.focus();
      return node.ownerDocument.activeElement === node || node.matches(':disabled') || setTimeout;
    }\n`;
    expect(await errors('src/internal/example.ts', code)).toEqual([
      'no-restricted-globals',
      'no-restricted-syntax',
      'no-restricted-syntax',
      'no-restricted-syntax',
      'no-restricted-syntax',
      'no-restricted-syntax',
      'no-restricted-globals',
    ]);
  });

  it('rejects reading and setting a text selection in shipped code', async () => {
    const code = `export function bad(area: HTMLTextAreaElement) {
      area.setSelectionRange(area.selectionStart ?? 0, area.selectionEnd ?? 0);
    }\n`;
    expect(await errors('src/internal/example.ts', code)).toEqual(['no-restricted-syntax', 'no-restricted-syntax', 'no-restricted-syntax']);
  });

  it('allows the same code in a browser adapter, and DOM types in type positions anywhere', async () => {
    expect(await errors('src/adapters/example.ts', 'export const isIn = (a: Element, b: Node) => a.contains(b) && b instanceof HTMLElement;\n')).toEqual([]);
    expect(await errors('src/internal/example.ts', 'export type Target = HTMLElement | null;\n')).toEqual([]);
  });
});
