import { type ReactNode, type Ref } from 'react';
import { type CalendarView, type WeekStart } from './days';
import { type EventEntry } from './Entry';
/** A day's meter squares: `filled`, then `partial` ones in a lighter fill. */
export type EventMeterCount = {
    filled: number;
    partial?: number;
};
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
    /**
     * `both` lets Up and Down also move to the previous and next day in the week, for a page that stacks the week's
     * days as rows; `horizontal` by default. The month and the hour grid keep their own Up and Down.
     */
    weekKeyAxis?: 'horizontal' | 'both';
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
    /**
     * A week day's meter squares in place of one per entry: `filled`, then `partial` in a lighter fill, such as drafts.
     * It is asked for every week day, and a day with neither draws no meter. The meter is decorative, so say both in
     * `summarize`.
     */
    meterCount?: (day: string, entries: readonly EventEntry[]) => EventMeterCount;
    /** Draws an entry in place of the default one. */
    renderEntry?: (entry: EventEntry) => ReactNode;
    isLoading?: boolean;
    /** Shown in place of the grid, with its own retry. */
    error?: ReactNode;
    /** The grid's accessible name. */
    label: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
    /**
     * `hours` draws the week (`view="week"`) as an hour grid: a head per day, an all-day row for entries without a
     * `start`, then a row per slot, each entry in the slot that holds its `start`. Where the week falls back to the
     * strip (`weekLayout`), the strip shows instead; `hourSpan="day"` never falls back. `days` by default.
     */
    grid?: 'days' | 'hours';
    /** The hour grid's span: the whole week, or the one day `anchor` names. `week` by default. */
    hourSpan?: 'week' | 'day';
    /** The hour grid's first hour, 0 by default. Entries before it sit in its first slot. */
    startHour?: number;
    /** The hour grid's end, the hour after its last slot, 24 by default. Entries after it sit in its last slot. */
    endHour?: number;
    /** The hour grid's slot length in minutes, 30 by default. */
    slotMinutes?: number;
    /** The hour the hour grid scrolls to the top of its own scroller on mount; the page never scrolls. */
    scrollToHour?: number;
    /** Minutes after midnight now; the hour grid draws a line at that time on today. */
    nowMinutes?: number;
    /** The now line's words for a screen reader, such as "Now 2:40 PM". */
    nowLabel?: (minutes: number) => string;
    /** The hour grid's all-day row head, such as "All day"; the row shows only while an entry has no `start`. */
    allDayLabel?: string;
    /**
     * An empty hour grid slot pressed (a click, Enter or Space), with its local ISO date-time, such as
     * `2026-12-08T09:30:00`. Each slot is then a target named by its weekday and time, such as "Tuesday 9:30 AM".
     */
    onSlot?: (dateTime: string) => void;
    /** Said after an empty slot's name, such as "empty" in "Tuesday 9:30 AM, empty". */
    emptySlotLabel?: string;
    /**
     * An hour grid entry dragged, or moved by the keyboard, to another slot: its `id` and the slot's local ISO
     * date-time. Each entry with a `start` that `canMove` allows gets a Move button: press it, choose a slot with the
     * arrow keys, Enter or Space to drop it there, Escape to cancel.
     */
    onMoveEntry?: (id: string, toDateTime: string) => void;
    /** Whether an entry may move, such as not once it is published; every timed entry by default. */
    canMove?: (entry: EventEntry) => boolean;
    /** The Move button's name, such as "Move Rye is back"; the entry's title by default. */
    moveLabel?: (entry: EventEntry) => string;
    /** Read with each slot while moving, such as "Arrow keys choose a time, Enter moves it here, Escape cancels". */
    moveHint?: string;
};
/**
 * A calendar the app feeds with dated entries: a week of seven columns, the same week as a compact strip, or a
 * month grid. Each day shows how full it is, today, the selected day and an overflow that opens the day. Arrow keys
 * move the day, Home and End go to the week's ends, Page Up and Page Down page; Tab enters the focused day's entries.
 */
export declare function EventCalendar({ view, anchor, onAnchorChange, entries, today, selected, onSelect, onOpenDay, onOpenEntry, firstDayOfWeek, weekLayout, weekKeyAxis, maxPerDay, maxMarks, viewAll, more, summarize, emptyDayLabel, emptyDayLabelFor, todayLabel, meter, meterCount, renderEntry, isLoading, error, label, className, ref, grid, hourSpan, startHour, endHour, slotMinutes, scrollToHour, nowMinutes, nowLabel, allDayLabel, onSlot, emptySlotLabel, onMoveEntry, canMove, moveLabel, moveHint, }: EventCalendarProps): import("react").JSX.Element;
