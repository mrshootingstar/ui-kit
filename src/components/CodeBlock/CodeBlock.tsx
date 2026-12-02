import type { Ref } from 'react';
import { browserClipboard, browserScheduler } from '../../adapters';
import { CodeBlockView } from './parts/CodeBlockView';

export { copiedDuration } from './parts/CodeBlockView';

export type CodeBlockProps = {
  /** The text shown and copied, as is. */
  code: string;
  /** Names the code for assistive technology, such as "Request example"; the scroll region takes it. */
  label: string;
  /** A language tag shown above the code, such as "JSON" or "Shell". It is a label only: the kit draws no syntax colours. */
  language?: string;
  /** Wraps long lines. Left out, lines keep their length and the code scrolls sideways inside the block. */
  wrap?: boolean;
  /** Lines to mark, counted from 1. */
  highlightLines?: readonly number[];
  /** The copy button's text. Translate it. */
  copyLabel?: string;
  /** The button's text for a short time after a copy, also announced politely. Translate it. */
  copiedLabel?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * Code or data in mono type on a tonal container, with a copy button. After a copy the button reads
 * `copiedLabel` for `copiedDuration` milliseconds and a polite status announces it once.
 */
export function CodeBlock({ wrap = false, copyLabel = 'Copy', copiedLabel = 'Copied', ...rest }: CodeBlockProps) {
  return <CodeBlockView {...rest} wrap={wrap} copyLabel={copyLabel} copiedLabel={copiedLabel} clipboard={browserClipboard} scheduler={browserScheduler} />;
}
