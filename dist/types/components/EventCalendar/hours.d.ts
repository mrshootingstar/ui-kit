import { type DayKey, type WeekStart } from './days';
/**
 * The hour grid's time math. Every time here is wall-clock time in the person's zone, with no offset: a slot is a
 * day and minutes after midnight, so a daylight-saving change never adds, drops or shifts a slot.
 */
/** The minutes after midnight that each slot starts at, from `startHour` up to `endHour`, `slotMinutes` apart. */
export declare function slotStarts(startHour: number, endHour: number, slotMinutes: number): number[];
/** A slot's local ISO date-time, such as `2026-12-09T09:30:00`. */
export declare function slotDateTime(day: string, minutes: number): string;
/** A local ISO date-time's day and minutes after midnight, or null when it is not one. */
export declare function dateTimeParts(dateTime: string): {
    day: string;
    minutes: number;
} | null;
/** The index of the slot that holds `minutes`: the last slot starting at or before it, the first or last when outside. */
export declare function slotIndex(starts: readonly number[], minutes: number): number;
/** Where the hour grid puts each entry: timed ones in their day's slot, side by side in time order; the rest all day. */
export type Placement<Entry> = {
    /** Entries without a start, by day. */
    allDay: Map<string, Entry[]>;
    /** Timed entries by `slotKey(day, index)`, in time order; one slot's entries sit side by side. */
    slots: Map<string, Entry[]>;
};
export declare const slotKey: (day: string, index: number) => string;
/**
 * Places entries on the shown days. An entry with a `start` sits in the slot that holds its time, clamped to the
 * first or last slot when it falls outside the hours shown; one without sits in its day's all-day row.
 */
export declare function placeEntries<Entry extends {
    day: string;
    minutes: number;
    start?: string;
}>(entries: readonly Entry[], days: readonly string[], starts: readonly number[]): Placement<Entry>;
/** How far through its slot `minutes` lies, from 0 at the slot's start to under 1; null outside the hours shown. */
export declare function nowOffset(starts: readonly number[], slotMinutes: number, minutes: number): {
    index: number;
    fraction: number;
} | null;
/** A place in the hour grid: a day and a row, where row -1 is the day's head and 0 on its slots. */
export type GridPlace = {
    day: string;
    row: number;
};
/**
 * Where a key moves focus in the hour grid. Up and down move a row, from the head (row -1, unless `firstRow` is 0)
 * to the last slot; the other day keys move the day as in the week, keeping the row. Returns null when it doesn't move.
 */
export declare function movedPlace(key: DayKey, at: GridPlace, rows: number, firstRow: -1 | 0, rtl: boolean, locale: string, firstDay: WeekStart): GridPlace | null;
/** The keyboard move of one entry: idle, or moving the entry `id` from the slot `from`. */
export type MoveState = {
    kind: 'idle';
} | {
    kind: 'moving';
    id: string;
    from: string;
};
export type MoveIntent = {
    type: 'start';
    id: string;
    from: string;
} | {
    type: 'drop';
    to: string;
} | {
    type: 'cancel';
};
/** The next move state, and the move to report when a drop lands somewhere new. */
export declare function nextMove(state: MoveState, intent: MoveIntent): {
    state: MoveState;
    moved?: {
        id: string;
        to: string;
    };
};
