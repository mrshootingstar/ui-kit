import { endOfMonth, endOfWeek, isSameMonth, parseDate, startOfMonth, startOfWeek, type CalendarDate } from '@internationalized/date';

export type CalendarView = 'week' | 'month';
export type WeekStart = 'mon' | 'sun';

/** The ISO days a view shows around `anchor`: one week, or the whole weeks that cover the month. */
export function shownDays(view: CalendarView, anchor: string, locale: string, firstDay: WeekStart): string[] {
  const day = parseDate(anchor);
  const first = startOfWeek(view === 'week' ? day : startOfMonth(day), locale, firstDay);
  const last = view === 'week' ? endOfWeek(day, locale, firstDay) : endOfWeek(endOfMonth(day), locale, firstDay);
  const days: string[] = [];
  for (let date: CalendarDate = first; date.compare(last) <= 0; date = date.add({ days: 1 })) days.push(date.toString());
  return days;
}

/** Whether `day` lies in the month of `anchor`. */
export const inMonth = (day: string, anchor: string) => isSameMonth(parseDate(day), parseDate(anchor));

/** Entries grouped by day, each day's in time order; days with nothing are absent. */
export function byDay<Entry extends { day: string; minutes: number }>(entries: readonly Entry[]): Map<string, Entry[]> {
  const groups = new Map<string, Entry[]>();
  for (const entry of entries) {
    const group = groups.get(entry.day);
    if (group) group.push(entry);
    else groups.set(entry.day, [entry]);
  }
  for (const group of groups.values()) group.sort((a, b) => a.minutes - b.minutes);
  return groups;
}

/** The keys that move the focused day, and where each moves it. */
export type DayKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End' | 'PageUp' | 'PageDown';

const dayKeys = new Set<string>(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown']);
export const isDayKey = (key: string): key is DayKey => dayKeys.has(key);

/**
 * The day a key moves focus to from `day`. Left and right follow the reading direction; up and down move a week in
 * the month (and do nothing in the week); Home and End go to the week's ends; Page Up and Page Down move a week or a
 * month. Returns null when the key does not move.
 */
export function movedDay(key: DayKey, day: string, view: CalendarView, rtl: boolean, locale: string, firstDay: WeekStart): string | null {
  const date = parseDate(day);
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
  switch (key) {
    case 'ArrowLeft':
    case 'ArrowRight':
      return date.add({ days: key === forward ? 1 : -1 }).toString();
    case 'ArrowUp':
    case 'ArrowDown':
      return view === 'month' ? date.add({ weeks: key === 'ArrowDown' ? 1 : -1 }).toString() : null;
    case 'Home':
      return startOfWeek(date, locale, firstDay).toString();
    case 'End':
      return endOfWeek(date, locale, firstDay).toString();
    case 'PageUp':
    case 'PageDown': {
      const step = key === 'PageDown' ? 1 : -1;
      return (view === 'week' ? date.add({ weeks: step }) : date.add({ months: step })).toString();
    }
  }
}

/** The day Up or Down moves to in a week whose days are stacked as rows; null for any other key. */
export const movedRow = (key: DayKey, day: string): string | null =>
  key === 'ArrowUp' || key === 'ArrowDown' ? parseDate(day).add({ days: key === 'ArrowDown' ? 1 : -1 }).toString() : null;

/** The status that matters most among several, for a narrow cell's one glyph. */
const urgency = ['attention', 'in-progress', 'scheduled', 'draft', 'projected', 'done'] as const;
export type EventStatus = (typeof urgency)[number];
export const mostUrgent = (statuses: readonly EventStatus[]): EventStatus | undefined =>
  urgency.find((status) => statuses.includes(status));
