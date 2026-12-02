import { Fragment, useId, type Ref } from 'react';
import { useLocale } from 'react-aria-components';
import { cx } from '../../internal';
import { countable, stackedMeterPercents } from './percents';

/** The status roles, and the three brand accents for parts that are not a status. */
export type StackedMeterTone = 'success' | 'warning' | 'error' | 'neutral' | 'primary' | 'secondary' | 'tertiary';

/** Each segment's fill, so parts never differ by colour alone. `outline` draws the border only. */
export type StackedMeterPattern = 'solid' | 'hatch' | 'dots' | 'outline';

export type StackedMeterSegment = {
  id: string;
  /** The segment's name in the text line, such as "done". */
  label: string;
  /** A count; the kit works out the percents. Negative values count as 0. */
  value: number;
  tone: StackedMeterTone;
  pattern: StackedMeterPattern;
};

/** A segment as the text line shows it: its value as counted and its whole percent of the total. */
export type StackedMeterShare = StackedMeterSegment & {
  percent: number;
  /** The percent, formatted for the locale, such as "62%". */
  percentText: string;
  /** The value, formatted for the locale, such as "1,318". */
  valueText: string;
};

export type StackedMeterProps = {
  /** The accessible name of the bar, such as "Coverage of item 41". */
  label: string;
  /** 2 to 6 parts of one whole, in the order shown. */
  segments: readonly StackedMeterSegment[];
  /** One segment's words in the text line; the kit joins them with " · ". Default: "62% done 31". */
  formatLine?: (share: StackedMeterShare) => string;
  /** Shows the text line under the bar. Hidden, it still describes the bar to assistive technology. */
  showLine?: boolean;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const separator = ' · ';

const defaultLine = ({ percentText, label, valueText }: StackedMeterShare) => `${percentText} ${label} ${valueText}`;

/**
 * One bar split into named parts of a whole, each with its own pattern as well as its colour, and
 * an optional text line naming each part with its percent and count. The percents are worked out
 * here, so the bar and the line always agree and always sum to 100.
 */
export function StackedMeter({ label, segments, formatLine = defaultLine, showLine = false, className, ref }: StackedMeterProps) {
  const lineId = useId();
  const { locale } = useLocale();
  const percentFormat = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 0 });
  const valueFormat = new Intl.NumberFormat(locale);
  const percents = stackedMeterPercents(segments.map((segment) => segment.value));
  const shares: StackedMeterShare[] = segments.map((segment, index) => {
    const value = countable(segment.value);
    const percent = percents[index]!;
    return { ...segment, value, percent, percentText: percentFormat.format(percent / 100), valueText: valueFormat.format(value) };
  });
  const words = shares.map(formatLine);

  return (
    <div ref={ref} className={cx('kit-stacked-meter', className)}>
      <div className="kit-stacked-meter__bar" role="img" aria-label={label} aria-describedby={lineId}>
        {shares
          .filter((share) => share.percent > 0)
          .map((share) => (
            <span
              key={share.id}
              className="kit-stacked-meter__segment"
              data-tone={share.tone}
              data-pattern={share.pattern}
              style={{ flexGrow: share.percent }}
            />
          ))}
      </div>
      {showLine ? (
        <p id={lineId} className="kit-stacked-meter__line">
          {shares.map((share, index) => (
            <Fragment key={share.id}>
              <span className="kit-stacked-meter__key" data-tone={share.tone} data-pattern={share.pattern} aria-hidden="true" />
              {index < shares.length - 1 ? `${words[index]}${separator}` : words[index]}
            </Fragment>
          ))}
        </p>
      ) : (
        <span id={lineId} className="kit-stacked-meter__description">
          {words.join(separator)}
        </span>
      )}
    </div>
  );
}
