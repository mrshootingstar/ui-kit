import { useState, type ReactNode, type Ref } from 'react';
import { Calendar as AriaCalendar } from 'react-aria-components';
import type { CalendarDate } from '@internationalized/date';
import { cx } from '../../internal';
import { browserDayClock } from '../../adapters';
import type { CalendarFirstDay, CalendarNaming } from './Calendar';
import { CalendarMonth } from './CalendarMonth';
import { dayOf, firstOfMonth, monthOf, toDay, toDayValue, useToday } from './iso';
import { LocaleScope } from './LocaleScope';

/** `default` shows the month heading and paging buttons; `none` leaves them to the page. */
export type MonthGridHeader = 'default' | 'none';

export type MonthGridProps = CalendarNaming & {
  /** The month shown (`YYYY-MM`); paging reports the next one through `onMonthChange`. */
  month?: string;
  defaultMonth?: string;
  onMonthChange?: (month: string) => void;
  /** The selected day (ISO day); `null` when none is selected. */
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (day: string) => void;
  /**
   * The caller's content inside each day cell, such as short bars; no interactive content. It is visual
   * only (hidden from screen readers, so it never conflicts with the day's name): give its spoken
   * equivalent with `describeDay`.
   */
  renderDay?: (day: string) => ReactNode;
  /** What a screen reader hears beyond the date for the focused day, such as a summary of its items. */
  describeDay?: (day: string) => string | null | undefined;
  /**
   * Supplementary content shown beside a cell while a pointer hovers it, on devices that hover.
   * The same information must be reachable by focus and selection; Escape hides it.
   */
  preview?: (day: string) => ReactNode;
  /** The ISO day drawn with the today marker; the platform's today when left out. */
  today?: string;
  firstDayOfWeek?: CalendarFirstDay;
  minValue?: string;
  maxValue?: string;
  isDisabled?: boolean;
  /**
   * `none` drops the month heading and the paging buttons, for a page whose own header names and pages
   * the month (`month` and `onMonthChange`). The grid keeps its accessible name, and Page Up and Page
   * Down still page.
   */
  header?: MonthGridHeader;
  /** Names the previous-month button; translate it with the rest of the UI. */
  previousLabel?: string;
  /** Names the next-month button; translate it with the rest of the UI. */
  nextLabel?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
  /**
   * The BCP 47 locale for this grid, such as `fr-FR`: its month and day names and first day of the week. Inherited
   * from the page (or an `I18nProvider` above) when left out. Changing it re-renders.
   */
  locale?: string;
};

/**
 * A month view that shows the caller's content in each day cell, not a day picker: people select a
 * day to see its items elsewhere. Arrow keys move by day and week, Page Up and Page Down by month.
 */
export function MonthGrid({
  month,
  defaultMonth,
  onMonthChange,
  selected,
  defaultSelected,
  onSelect,
  renderDay,
  describeDay,
  preview,
  today,
  minValue,
  maxValue,
  header = 'default',
  previousLabel = 'Previous month',
  nextLabel = 'Next month',
  className,
  ref,
  ...rest
}: MonthGridProps) {
  const currentToday = useToday(today, browserDayClock);
  const [focused, setFocused] = useState<CalendarDate>(() => {
    const day = selected ?? defaultSelected;
    const shownMonth = month ?? defaultMonth;
    if (day && (!shownMonth || day.startsWith(shownMonth))) return toDay(day);
    return shownMonth ? firstOfMonth(shownMonth) : toDay(currentToday);
  });
  const [previewHidden, setPreviewHidden] = useState(false);
  const shown = month ?? monthOf(focused);
  const focusedValue = monthOf(focused) === shown ? focused : firstOfMonth(shown);

  return (
    <LocaleScope locale={rest.locale}>
      <AriaCalendar<CalendarDate>
        {...rest}
        ref={ref}
        value={toDayValue(selected)}
        defaultValue={toDayValue(defaultSelected)}
        onChange={onSelect && ((date) => onSelect(dayOf(date)))}
        focusedValue={focusedValue}
        onFocusChange={(date) => {
          setFocused(date);
          if (monthOf(date) !== shown) onMonthChange?.(monthOf(date));
        }}
        minValue={toDayValue(minValue)}
        maxValue={toDayValue(maxValue)}
        className={cx('kit-calendar', 'kit-month-grid', className)}
        data-header={header === 'none' ? 'none' : undefined}
        data-preview-hidden={previewHidden ? 'true' : undefined}
      >
        {/* Escape hides the hover preview until the pointer enters another day. */}
        <div className="kit-month-grid__frame" onKeyDown={(event) => event.key === 'Escape' && setPreviewHidden(true)}>
          <CalendarMonth
            look={{ today: currentToday, describeDay, renderDay, preview, onHoverDay: () => setPreviewHidden(false) }}
            previousLabel={previousLabel}
            nextLabel={nextLabel}
            header={header}
          />
        </div>
      </AriaCalendar>
    </LocaleScope>
  );
}
