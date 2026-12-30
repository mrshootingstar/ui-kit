import type { Ref } from 'react';
import { ProgressBar } from 'react-aria-components';
import { cx } from '../../internal';

/** How an unknown amount moves: one bar sweeping across, or the theme's colours flowing along the whole track. */
export type LinearProgressIndeterminateStyle = 'sweep' | 'flow';

export type LinearProgressProps = {
  value?: number;
  minValue?: number;
  maxValue?: number;
  /** An unknown amount: shown moving, never announced as zero. */
  isIndeterminate?: boolean;
  /** `flow` suits an answer being written or searched for. Used only while `isIndeterminate`. */
  indeterminateStyle?: LinearProgressIndeterminateStyle;
  id?: string;
  /** The accessible name; the page shows its own words beside the bar. */
  label: string;
  /** The value in words, as the page says it, such as "12 of 30 lessons". */
  valueText?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * Determinate or indeterminate (`isIndeterminate`) linear progress. An unknown amount is never
 * announced as zero: it is indeterminate.
 */
export function LinearProgress({ label, valueText, indeterminateStyle = 'sweep', className, ...rest }: LinearProgressProps) {
  return (
    <ProgressBar
      {...rest}
      aria-label={label}
      valueLabel={valueText}
      className={cx('kit-linear-progress', className)}
      data-indeterminate={rest.isIndeterminate || undefined}
      data-indeterminate-style={rest.isIndeterminate ? indeterminateStyle : undefined}
    >
      {({ percentage = 0, isIndeterminate }) => (
        <span className="kit-linear-progress__track">
          <span
            className="kit-linear-progress__indicator"
            style={isIndeterminate ? undefined : { inlineSize: `${percentage}%` }}
          />
          {!isIndeterminate && <span className="kit-linear-progress__stop" />}
        </span>
      )}
    </ProgressBar>
  );
}
