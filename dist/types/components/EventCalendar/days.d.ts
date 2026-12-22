export type CalendarView = 'week' | 'month';
export type WeekStart = 'mon' | 'sun';
/** The ISO days a view shows around `anchor`: one week, or the whole weeks that cover the month. */
export declare function shownDays(view: CalendarView, anchor: string, locale: string, firstDay: WeekStart): string[];
/** Whether `day` lies in the month of `anchor`. */
export declare const inMonth: (day: string, anchor: string) => boolean;
/** Entries grouped by day, each day's in time order; days with nothing are absent. */
export declare function byDay<Entry extends {
    day: string;
    minutes: number;
}>(entries: readonly Entry[]): Map<string, Entry[]>;
/** The keys that move the focused day, and where each moves it. */
export type DayKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End' | 'PageUp' | 'PageDown';
export declare const isDayKey: (key: string) => key is DayKey;
/**
 * The day a key moves focus to from `day`. Left and right follow the reading direction; up and down move a week in
 * the month (and do nothing in the week); Home and End go to the week's ends; Page Up and Page Down move a week or a
 * month. Returns null when the key does not move.
 */
export declare function movedDay(key: DayKey, day: string, view: CalendarView, rtl: boolean, locale: string, firstDay: WeekStart): string | null;
/** The day Up or Down moves to in a week whose days are stacked as rows; null for any other key. */
export declare const movedRow: (key: DayKey, day: string) => string | null;
/** The status that matters most among several, for a narrow cell's one glyph. */
declare const urgency: readonly ["attention", "in-progress", "scheduled", "draft", "projected", "done"];
export type EventStatus = (typeof urgency)[number];
export declare const mostUrgent: (statuses: readonly EventStatus[]) => EventStatus | undefined;
export {};
