import { type ReactNode, type Ref } from 'react';
import { type CalendarView, type WeekStart } from './days';
import { type EventEntry } from './Entry';
export type EventCalendarProps = {
    view: CalendarView;
    /** Any ISO day in the week or month shown. */
    anchor: string;
    /** Called with a day outside the shown span when the keyboard moves there (Page Up, Page Down, or past an edge). */
    onAnchorChange?: (day: string) => void;
    entries: readonly EventEntry[];
    /** The ISO day drawn as today. */
    today: string;
    selected?: string | null;
    /** A strip or month cell pressed, or Enter or Space on one. */
    onSelect?: (day: string) => void;
    /** A week column's head pressed, or a day's "View all" or "+K more". */
    onOpenDay?: (day: string) => void;
    /** Called when an entry opens. With an `href` too, a plain click calls it instead of loading the page; new-tab clicks stay native. */
    onOpenEntry?: (id: string) => void;
    firstDayOfWeek?: WeekStart;
    /** `auto` shows the strip when a column would be under 7.5rem: on a phone, or at large text sizes. */
    weekLayout?: 'auto' | 'columns' | 'strip';
    /** The most entries a day lists (6 in the week, 3 in the month); a day over it lists one fewer and its overflow button. */
    maxPerDay?: number;
    /** The slots for an entry's marks, 4 by default; past it the last slot becomes "+N", so 4 shows three marks and "+7" for ten. */
    maxMarks?: number;
    /** A week column's overflow button, such as "View all 12 entries". */
    viewAll: (total: number) => string;
    /** A month cell's overflow button, such as "+10 more". */
    more: (hidden: number) => string;
    /** A day's count line, shown and read as part of the day's name, such as "12 entries · 1 draft". */
    summarize: (day: string, entries: readonly EventEntry[]) => string;
    /** The week's word for a day with nothing, such as "Nothing planned". */
    emptyDayLabel: string;
    /**
     * The word for one empty day, in place of `emptyDayLabel`, so a day the app hasn't read whole can say
     * something else, or nothing (an empty string).
     */
    emptyDayLabelFor?: (day: string) => string;
    /** The visible word on today, such as "Today". */
    todayLabel: string;
    /** One square per entry on one fixed scale, `max` filled meaning max or more; `{ max: 10 }` by default, or `false`. */
    meter?: {
        max: number;
    } | false;
    /** Draws an entry in place of the default one. */
    renderEntry?: (entry: EventEntry) => ReactNode;
    isLoading?: boolean;
    /** Shown in place of the grid, with its own retry. */
    error?: ReactNode;
    /** The grid's accessible name. */
    label: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * A calendar the app feeds with dated entries: a week of seven columns, the same week as a compact strip, or a
 * month grid. Each day shows how full it is, today, the selected day and an overflow that opens the day. Arrow keys
 * move the day, Home and End go to the week's ends, Page Up and Page Down page; Tab enters the focused day's entries.
 */
export declare function EventCalendar({ view, anchor, onAnchorChange, entries, today, selected, onSelect, onOpenDay, onOpenEntry, firstDayOfWeek, weekLayout, maxPerDay, maxMarks, viewAll, more, summarize, emptyDayLabel, emptyDayLabelFor, todayLabel, meter, renderEntry, isLoading, error, label, className, ref, }: EventCalendarProps): import("react").JSX.Element;
