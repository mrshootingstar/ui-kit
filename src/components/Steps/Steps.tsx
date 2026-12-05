import type { Ref } from 'react';
import { VisuallyHidden } from 'react-aria-components';
import { cx, Mark } from '../../internal';

/** A step's state, shown by its glyph's shape and said in words: a filled tick, a thick ring or a thin ring. */
export type StepState = 'done' | 'current' | 'upcoming';

export type StepItem = {
  id: string;
  label: string;
  state: StepState;
  /** A short line after the label, such as the current step's date. */
  detail?: string;
};

/** The words read after each step's label; translate them with the rest of the UI. */
export type StepStateLabels = Record<StepState, string>;

export type StepsProps = {
  /** The list's accessible name, such as "Reminders". */
  label: string;
  items: readonly StepItem[];
  /** "done", "next" and "later" by default. */
  stateLabels?: StepStateLabels;
  className?: string;
  ref?: Ref<HTMLOListElement>;
};

const defaultStateLabels: StepStateLabels = { done: 'done', current: 'next', upcoming: 'later' };

/**
 * A compact, non-interactive track of checkpoints in one line that wraps: done, the current one with its
 * detail, and the ones after it. An ordered list; each state is a glyph shape and a word, never colour alone.
 */
export function Steps({ label, items, stateLabels = defaultStateLabels, className, ref }: StepsProps) {
  return (
    <ol ref={ref} aria-label={label} className={cx('kit-steps', className)}>
      {items.map((item) => (
        <li key={item.id} className="kit-steps__item" data-state={item.state} aria-current={item.state === 'current' ? 'step' : undefined}>
          <span className="kit-steps__head">
            <span className="kit-steps__glyph" aria-hidden="true">
              {item.state === 'done' && <Mark kind="check" className="kit-steps__mark" />}
            </span>
            <span className="kit-steps__label">{item.label}</span>
            <VisuallyHidden elementType="span">{`, ${stateLabels[item.state]}`}</VisuallyHidden>
          </span>
          {item.detail && <span className="kit-steps__detail">{item.detail}</span>}
        </li>
      ))}
    </ol>
  );
}
