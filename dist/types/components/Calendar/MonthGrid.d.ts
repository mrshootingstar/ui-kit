import { type ReactNode, type Ref } from 'react';
import type { CalendarFirstDay, CalendarNaming } from './Calendar';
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
    /** Names the previous-month button; translate it with the rest of the UI. */
    previousLabel?: string;
    /** Names the next-month button; translate it with the rest of the UI. */
    nextLabel?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * A month view that shows the caller's content in each day cell, not a day picker: people select a
 * day to see its items elsewhere. Arrow keys move by day and week, Page Up and Page Down by month.
 */
export declare function MonthGrid({ month, defaultMonth, onMonthChange, selected, defaultSelected, onSelect, renderDay, describeDay, preview, today, minValue, maxValue, previousLabel, nextLabel, className, ref, ...rest }: MonthGridProps): import("react").JSX.Element;
