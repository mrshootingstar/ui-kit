import { useMemo, useState, type Ref } from 'react';
import { Calendar as AriaCalendar, RangeCalendar as AriaRangeCalendar, type DateValue } from 'react-aria-components';
import type { CalendarDate } from '@internationalized/date';
import { cx } from '../../internal';
import { browserDayClock } from '../../adapters';
import { CalendarMonth } from './CalendarMonth';
import { dayOf, toDay, toDayValue, useToday, type Band } from './iso';

/** Name a calendar with `aria-label`, or with `aria-labelledby` pointing at a visible title above it. */
export type CalendarNaming = { 'aria-label': string; 'aria-labelledby'?: string } | { 'aria-label'?: string; 'aria-labelledby': string };

/** The day a week starts on; the locale decides when it is left out. */
export type CalendarFirstDay = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

/** A run of days, `from` and `to` inclusive (ISO days), drawn as a band; `strong` draws it filled. */
export type CalendarBand = Band;

/** An inclusive run of ISO days. */
export type DayRange = { start: string; end: string };

/** Props shared by the inline calendars and the month grid. */
type MonthViewProps = {
  /** The first day that can be chosen (ISO day). */
  minValue?: string;
  /** The last day that can be chosen (ISO day). */
  maxValue?: string;
  /** The ISO day drawn with the today marker; the platform's today when left out. */
  today?: string;
  firstDayOfWeek?: CalendarFirstDay;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  /** Names the previous-month button; translate it with the rest of the UI. */
  previousLabel?: string;
  /** Names the next-month button; translate it with the rest of the UI. */
  nextLabel?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/** Props shared by the day-picking calendars. */
type PickingProps = MonthViewProps & {
  /**
   * Days that stay visible and focusable but can't be chosen: return the reason, which the note line
   * under the grid shows and a screen reader hears, or `null` for a day that can be chosen.
   */
  unavailableReason?: (day: string) => string | null | undefined;
  /** What the focused day means, shown in the note line and heard by a screen reader. */
  describeDay?: (day: string) => string | null | undefined;
  /** The ISO day the calendar opens on while there is no value; today when left out. */
  defaultFocusedDay?: string;
};

export type CalendarProps = CalendarNaming &
  PickingProps & {
    /** The chosen days (ISO days). */
    value?: readonly string[];
    /** Called with the tapped day; the caller decides what a tap does and updates `value`. */
    onPick?: (day: string) => void;
    /** Runs of days drawn as bands under the day numbers. */
    bands?: readonly CalendarBand[];
  };

export type RangeCalendarProps = CalendarNaming &
  PickingProps & {
    /** The chosen range; `null` when none is chosen. */
    value?: DayRange | null;
    defaultValue?: DayRange | null;
    /** Called when a range is complete: the first tap sets the start, the second the end. */
    onChange?: (range: DayRange) => void;
  };

const none: readonly string[] = [];

const unavailable = (reason: PickingProps['unavailableReason']) => reason && ((date: DateValue) => Boolean(reason(dayOf(date))));

/** The tapped day: the one day that one selection has and the other lacks. */
const toggled = (before: readonly string[], after: readonly string[]) =>
  after.find((day) => !before.includes(day)) ?? before.find((day) => !after.includes(day));

/**
 * An inline month calendar where people tap days. Each tap reports its day through `onPick`, and the
 * caller decides what it means (toggle a day, widen a run); `value` shows the chosen days and
 * `bands` draws runs of days. Arrow keys move by day and week, Page Up and Page Down by month.
 */
export function Calendar({
  value = none,
  onPick,
  bands,
  minValue,
  maxValue,
  today,
  unavailableReason,
  describeDay,
  defaultFocusedDay,
  previousLabel = 'Previous month',
  nextLabel = 'Next month',
  className,
  ref,
  ...rest
}: CalendarProps) {
  const currentToday = useToday(today, browserDayClock);
  const selected = useMemo(() => value.map(toDay), [value]);
  const [initialFocus] = useState(() => toDay(value[0] ?? defaultFocusedDay ?? currentToday));
  return (
    <AriaCalendar<CalendarDate, 'multiple'>
      {...rest}
      ref={ref}
      selectionMode="multiple"
      value={selected}
      onChange={(dates) => {
        const day = toggled(value, dates.map(dayOf));
        if (day) onPick?.(day);
      }}
      defaultFocusedValue={initialFocus}
      minValue={toDayValue(minValue)}
      maxValue={toDayValue(maxValue)}
      isDateUnavailable={unavailable(unavailableReason)}
      className={cx('kit-calendar', className)}
    >
      <CalendarMonth look={{ today: currentToday, unavailableReason, describeDay, bands }} previousLabel={previousLabel} nextLabel={nextLabel} />
    </AriaCalendar>
  );
}

const toRange = (range: DayRange | null | undefined) =>
  range === undefined ? undefined : range === null ? null : { start: toDay(range.start), end: toDay(range.end) };

/**
 * An inline month calendar that picks a start and an end day, both inclusive. The first tap sets
 * the start and the second the end; the keyboard does the same with Enter.
 */
export function RangeCalendar({
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  today,
  unavailableReason,
  describeDay,
  defaultFocusedDay,
  previousLabel = 'Previous month',
  nextLabel = 'Next month',
  className,
  ref,
  ...rest
}: RangeCalendarProps) {
  const currentToday = useToday(today, browserDayClock);
  const [initialFocus] = useState(() => toDay((value ?? defaultValue)?.start ?? defaultFocusedDay ?? currentToday));
  return (
    <AriaRangeCalendar<CalendarDate>
      {...rest}
      ref={ref}
      value={toRange(value)}
      defaultValue={toRange(defaultValue)}
      onChange={onChange && ((range) => onChange({ start: dayOf(range.start), end: dayOf(range.end) }))}
      defaultFocusedValue={initialFocus}
      minValue={toDayValue(minValue)}
      maxValue={toDayValue(maxValue)}
      isDateUnavailable={unavailable(unavailableReason)}
      className={cx('kit-calendar', className)}
      data-range="true"
    >
      <CalendarMonth look={{ today: currentToday, unavailableReason, describeDay }} previousLabel={previousLabel} nextLabel={nextLabel} />
    </AriaRangeCalendar>
  );
}
