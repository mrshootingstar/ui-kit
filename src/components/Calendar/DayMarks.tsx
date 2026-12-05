import type { ReactNode } from 'react';
import { cx } from '../../internal';

/**
 * A mark's status, shown by the glyph's shape as well as its colour: a ring (neutral), a half-filled ring
 * (draft, an unfinished item), a dot (success), a triangle (warning) or a square (error).
 */
export type DayMarkStatus = 'neutral' | 'draft' | 'success' | 'warning' | 'error';

export type DayMark = {
  /** The short visible text, such as a time. */
  text: string;
  /** A small decorative icon before the text, such as the item's channel. */
  icon?: ReactNode;
  status?: DayMarkStatus;
};

export type DayMarksProps = {
  items: readonly DayMark[];
  /** The most marks drawn; the rest are counted by `more`. 3 by default. */
  max?: number;
  /** The count of marks not drawn, such as "+2"; translate it with the rest of the UI. */
  more?: (hidden: number) => string;
  className?: string;
};

const plus = (hidden: number) => `+${hidden}`;

/**
 * A compact list of a day's items inside a `MonthGrid` cell, returned from `renderDay`: each a status
 * glyph, an optional icon and a short text, then a count of the rest. In a narrow month grid the marks
 * collapse to their glyphs. Visual only, like all `renderDay` content: say the same with `describeDay`.
 * The texts are drawn as generated content, so the day button's name (its date and `describeDay`) is
 * not checked against them as visible label text.
 */
export function DayMarks({ items, max = 3, more = plus, className }: DayMarksProps) {
  const shown = items.slice(0, Math.max(0, max));
  const hidden = items.length - shown.length;
  return (
    <span className={cx('kit-day-marks', className)}>
      {shown.map((item, index) => (
        <span key={index} className="kit-day-marks__item" data-status={item.status ?? 'neutral'}>
          <span className="kit-day-marks__glyph" />
          {item.icon != null && <span className="kit-day-marks__icon">{item.icon}</span>}
          <span className="kit-day-marks__text" data-text={item.text} />
        </span>
      ))}
      {hidden > 0 && <span className="kit-day-marks__more" data-text={more(hidden)} />}
    </span>
  );
}
