import { CalendarDateTime, parseDate, parseDateTime } from '@internationalized/date';
import { movedDay, type DayKey, type WeekStart } from './days';

/**
 * The hour grid's time math. Every time here is wall-clock time in the person's zone, with no offset: a slot is a
 * day and minutes after midnight, so a daylight-saving change never adds, drops or shifts a slot.
 */

/** The minutes after midnight that each slot starts at, from `startHour` up to `endHour`, `slotMinutes` apart. */
export function slotStarts(startHour: number, endHour: number, slotMinutes: number): number[] {
  const step = Math.max(1, Math.round(slotMinutes));
  const from = Math.max(0, Math.min(24, startHour)) * 60;
  const to = Math.max(0, Math.min(24, endHour)) * 60;
  const starts: number[] = [];
  for (let minutes = from; minutes < to; minutes += step) starts.push(minutes);
  return starts;
}

/** A slot's local ISO date-time, such as `2026-12-09T09:30:00`. */
export function slotDateTime(day: string, minutes: number): string {
  const date = parseDate(day);
  return new CalendarDateTime(date.year, date.month, date.day, Math.floor(minutes / 60), minutes % 60).toString();
}

/** A local ISO date-time's day and minutes after midnight, or null when it is not one. */
export function dateTimeParts(dateTime: string): { day: string; minutes: number } | null {
  try {
    const parsed = parseDateTime(dateTime);
    return { day: parsed.toString().slice(0, 10), minutes: parsed.hour * 60 + parsed.minute };
  } catch {
    return null;
  }
}

/** The index of the slot that holds `minutes`: the last slot starting at or before it, the first or last when outside. */
export function slotIndex(starts: readonly number[], minutes: number): number {
  let index = 0;
  while (index + 1 < starts.length && starts[index + 1]! <= minutes) index += 1;
  return index;
}

/** Where the hour grid puts each entry: timed ones in their day's slot, side by side in time order; the rest all day. */
export type Placement<Entry> = {
  /** Entries without a start, by day. */
  allDay: Map<string, Entry[]>;
  /** Timed entries by `slotKey(day, index)`, in time order; one slot's entries sit side by side. */
  slots: Map<string, Entry[]>;
};

export const slotKey = (day: string, index: number) => `${day}/${index}`;

/**
 * Places entries on the shown days. An entry with a `start` sits in the slot that holds its time, clamped to the
 * first or last slot when it falls outside the hours shown; one without sits in its day's all-day row.
 */
export function placeEntries<Entry extends { day: string; minutes: number; start?: string }>(
  entries: readonly Entry[],
  days: readonly string[],
  starts: readonly number[],
): Placement<Entry> {
  const shown = new Set(days);
  const allDay = new Map<string, Entry[]>();
  const timed: { entry: Entry; key: string; minutes: number }[] = [];
  for (const entry of entries) {
    const at = entry.start === undefined ? null : dateTimeParts(entry.start);
    const day = at?.day ?? entry.day;
    if (!shown.has(day)) continue;
    if (!at || starts.length === 0) {
      const group = allDay.get(day);
      if (group) group.push(entry);
      else allDay.set(day, [entry]);
      continue;
    }
    timed.push({ entry, key: slotKey(day, slotIndex(starts, at.minutes)), minutes: at.minutes });
  }
  timed.sort((a, b) => a.minutes - b.minutes);
  const slots = new Map<string, Entry[]>();
  for (const { entry, key } of timed) {
    const group = slots.get(key);
    if (group) group.push(entry);
    else slots.set(key, [entry]);
  }
  for (const group of allDay.values()) group.sort((a, b) => a.minutes - b.minutes);
  return { allDay, slots };
}

/** How far through its slot `minutes` lies, from 0 at the slot's start to under 1; null outside the hours shown. */
export function nowOffset(starts: readonly number[], slotMinutes: number, minutes: number): { index: number; fraction: number } | null {
  if (starts.length === 0) return null;
  const first = starts[0]!;
  const end = starts.at(-1)! + slotMinutes;
  if (minutes < first || minutes >= end) return null;
  const index = slotIndex(starts, minutes);
  return { index, fraction: (minutes - starts[index]!) / slotMinutes };
}

/** A place in the hour grid: a day and a row, where row -1 is the day's head and 0 on its slots. */
export type GridPlace = { day: string; row: number };

/**
 * Where a key moves focus in the hour grid. Up and down move a row, from the head (row -1, unless `firstRow` is 0)
 * to the last slot; the other day keys move the day as in the week, keeping the row. Returns null when it doesn't move.
 */
export function movedPlace(
  key: DayKey,
  at: GridPlace,
  rows: number,
  firstRow: -1 | 0,
  rtl: boolean,
  locale: string,
  firstDay: WeekStart,
): GridPlace | null {
  if (key === 'ArrowUp' || key === 'ArrowDown') {
    const row = at.row + (key === 'ArrowDown' ? 1 : -1);
    return row < firstRow || row >= rows ? null : { day: at.day, row };
  }
  const day = movedDay(key, at.day, 'week', rtl, locale, firstDay);
  return day ? { day, row: at.row } : null;
}

/** The keyboard move of one entry: idle, or moving the entry `id` from the slot `from`. */
export type MoveState = { kind: 'idle' } | { kind: 'moving'; id: string; from: string };

export type MoveIntent = { type: 'start'; id: string; from: string } | { type: 'drop'; to: string } | { type: 'cancel' };

/** The next move state, and the move to report when a drop lands somewhere new. */
export function nextMove(state: MoveState, intent: MoveIntent): { state: MoveState; moved?: { id: string; to: string } } {
  switch (intent.type) {
    case 'start':
      return { state: { kind: 'moving', id: intent.id, from: intent.from } };
    case 'drop':
      if (state.kind === 'idle') return { state };
      return state.from === intent.to ? { state: { kind: 'idle' } } : { state: { kind: 'idle' }, moved: { id: state.id, to: intent.to } };
    case 'cancel':
      return { state: { kind: 'idle' } };
  }
}
