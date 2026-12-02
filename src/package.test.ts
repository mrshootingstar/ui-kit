// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const manifest = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'package.json'), 'utf8')) as {
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
};

describe('package manifest', () => {
  it('has React Aria Components and its date library as its only runtime dependencies', () => {
    expect(Object.keys(manifest.dependencies ?? {})).toEqual(['@internationalized/date', 'react-aria-components']);
  });

  it('has only react and react-dom as required peers, and stylelint (for the shipped presets) as an optional one', () => {
    const optional = (name: string) => manifest.peerDependenciesMeta?.[name]?.optional === true;
    const peers = Object.keys(manifest.peerDependencies ?? {}).sort();
    expect(peers.filter((name) => !optional(name))).toEqual(['react', 'react-dom']);
    expect(peers.filter(optional)).toEqual(['stylelint']);
  });
});
