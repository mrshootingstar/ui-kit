import type { Ref } from 'react';
import { ProgressBar } from 'react-aria-components';
import { cx } from '../../internal';

export type CircularProgressProps = {
  value?: number;
  minValue?: number;
  maxValue?: number;
  /** An unknown amount: shown turning, never announced as zero. */
  isIndeterminate?: boolean;
  id?: string;
  /** The accessible name; the page shows its own words beside the circle. */
  label: string;
  /** The value in words, as the page says it, such as "3 of 8 files". */
  valueText?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const indeterminateArc = 25;

/** Determinate or indeterminate (`isIndeterminate`) circular progress, for compact places. */
export function CircularProgress({ label, valueText, className, ...rest }: CircularProgressProps) {
  return (
    <ProgressBar
      {...rest}
      aria-label={label}
      valueLabel={valueText}
      className={cx('kit-circular-progress', className)}
      data-indeterminate={rest.isIndeterminate || undefined}
    >
      {({ percentage = 0, isIndeterminate }) => {
        const arc = isIndeterminate ? indeterminateArc : percentage;
        return (
          <svg className="kit-circular-progress__svg" viewBox="0 0 48 48" aria-hidden="true">
            <circle className="kit-circular-progress__track" cx="24" cy="24" r="20" pathLength={100} />
            <circle
              className="kit-circular-progress__indicator"
              cx="24"
              cy="24"
              r="20"
              pathLength={100}
              strokeDasharray={`${arc} ${100 - arc}`}
            />
          </svg>
        );
      }}
    </ProgressBar>
  );
}
