import { type Ref } from 'react';
import { type Band } from './iso';
/** Name a calendar with `aria-label`, or with `aria-labelledby` pointing at a visible title above it. */
export type CalendarNaming = {
    'aria-label': string;
    'aria-labelledby'?: string;
} | {
    'aria-label'?: string;
    'aria-labelledby': string;
};
/** The day a week starts on; the locale decides when it is left out. */
export type CalendarFirstDay = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';
/** A run of days, `from` and `to` inclusive (ISO days), drawn as a band; `strong` draws it filled. */
export type CalendarBand = Band;
/** An inclusive run of ISO days. */
export type DayRange = {
    start: string;
    end: string;
};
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
export type CalendarProps = CalendarNaming & PickingProps & {
    /** The chosen days (ISO days). */
    value?: readonly string[];
    /** Called with the tapped day; the caller decides what a tap does and updates `value`. */
    onPick?: (day: string) => void;
    /** Runs of days drawn as bands under the day numbers. */
    bands?: readonly CalendarBand[];
};
export type RangeCalendarProps = CalendarNaming & PickingProps & {
    /** The chosen range; `null` when none is chosen. */
    value?: DayRange | null;
    defaultValue?: DayRange | null;
    /** Called when a range is complete: the first tap sets the start, the second the end. */
    onChange?: (range: DayRange) => void;
};
/**
 * An inline month calendar where people tap days. Each tap reports its day through `onPick`, and the
 * caller decides what it means (toggle a day, widen a run); `value` shows the chosen days and
 * `bands` draws runs of days. Arrow keys move by day and week, Page Up and Page Down by month.
 */
export declare function Calendar({ value, onPick, bands, minValue, maxValue, today, unavailableReason, describeDay, defaultFocusedDay, previousLabel, nextLabel, className, ref, ...rest }: CalendarProps): import("react").JSX.Element;
/**
 * An inline month calendar that picks a start and an end day, both inclusive. The first tap sets
 * the start and the second the end; the keyboard does the same with Enter.
 */
export declare function RangeCalendar({ value, defaultValue, onChange, minValue, maxValue, today, unavailableReason, describeDay, defaultFocusedDay, previousLabel, nextLabel, className, ref, ...rest }: RangeCalendarProps): import("react").JSX.Element;
export {};
