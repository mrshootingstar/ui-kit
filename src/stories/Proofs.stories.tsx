import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import tokens from '../tokens/tokens.css?raw';
import '../tokens/test-presets/round-serif.css';
import { Overview } from './Overview';

/** Every token the default file defines, reset to `initial`: the subtree renders as if no token file were loaded. */
const noTokens = Object.fromEntries(
  [...new Set(tokens.match(/--kit-[a-z0-9-]+(?=:)/g))].map((name) => [name, 'initial']),
) as CSSProperties;

/** Proof (a): core CSS with an empty token file. Structure, the 24px target floor and visible focus remain. */
function Naked() {
  return (
    <div style={noTokens} data-proof="naked">
      <Overview title="Without tokens" />
    </div>
  );
}

/** Proof (b): a test preset that is a token file only (tokens/test-presets/round-serif.json): round corners, a serif face, other colours. */
function RoundSerif() {
  return (
    <div data-theme="round-serif" data-proof="round-serif" className="kit-showcase__preset">
      <Overview title="Round serif test preset" />
    </div>
  );
}

const meta = {
  title: 'Proofs',
  parameters: { layout: 'padded' },
} satisfies Meta;

export default meta;

export const WithoutTokens: StoryObj = { name: 'Without tokens', render: () => <Naked /> };
export const RoundSerifPreset: StoryObj = { name: 'Round serif preset', render: () => <RoundSerif /> };
