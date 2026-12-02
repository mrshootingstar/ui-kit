import { Fragment, useEffect, useState, type Ref } from 'react';
import { cx } from '../../../internal';
import type { ClipboardPort, Scheduler } from '../../../ports';
import { Button } from '../../Button';

/** How long the copy button shows its copied label, in milliseconds. */
export const copiedDuration = 2000;

/** The code's lines for display: split on line breaks, without the one empty line a final break would add. */
export const codeLines = (code: string): string[] => code.replace(/\r?\n$/, '').split(/\r?\n/);

export type CodeBlockViewProps = {
  code: string;
  label: string;
  language?: string;
  wrap: boolean;
  highlightLines?: readonly number[];
  copyLabel: string;
  copiedLabel: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
  clipboard: ClipboardPort;
  scheduler: Scheduler;
};

/** The code block with its platform ports injected. The public `CodeBlock` passes the browser ones. */
export function CodeBlockView({ code, label, language, wrap, highlightLines = [], copyLabel, copiedLabel, className, ref, clipboard, scheduler }: CodeBlockViewProps) {
  // Counts successful copies, so a second copy restarts the timer; 0 is the resting state.
  const [copies, setCopies] = useState(0);
  const isCopied = copies > 0;

  useEffect(() => {
    if (copies === 0) return;
    return scheduler.after(copiedDuration, () => setCopies(0));
  }, [copies, scheduler]);

  const copy = async () => {
    try {
      await clipboard.writeText(code);
      setCopies((count) => count + 1);
    } catch {
      // The platform refused; the code stays selectable, so the reader can copy it by hand.
    }
  };

  const highlighted = new Set(highlightLines);
  const lines = codeLines(code);

  return (
    <div ref={ref} className={cx('kit-code-block', className)} data-wrap={wrap || undefined} data-copied={isCopied || undefined}>
      <div className="kit-code-block__header">
        {language && <span className="kit-code-block__language">{language}</span>}
        <Button variant="text" className="kit-code-block__copy" onPress={() => void copy()}>
          {isCopied ? copiedLabel : copyLabel}
        </Button>
      </div>
      <pre className="kit-code-block__pre" role="group" aria-label={label} tabIndex={wrap ? undefined : 0}>
        <code className="kit-code-block__code" data-language={language}>
          {lines.map((line, index) => (
            <Fragment key={index}>
              <span className="kit-code-block__line" data-highlighted={highlighted.has(index + 1) || undefined}>
                {line}
              </span>
              {index < lines.length - 1 && '\n'}
            </Fragment>
          ))}
        </code>
      </pre>
      <span role="status" className="kit-code-block__status">
        {isCopied ? copiedLabel : null}
      </span>
    </div>
  );
}
