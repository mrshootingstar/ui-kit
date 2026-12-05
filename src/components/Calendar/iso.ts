import { parseDate, parseDateTime, parseTime, toCalendarDate, type CalendarDate, type CalendarDateTime, type Time } from '@internationalized/date';
import { useState } from 'react';
import type { DateValue, TimeValue } from 'react-aria-components';
import type { DayClock } from '../../ports';

/** The calendar family speaks ISO strings at its edge: days `YYYY-MM-DD`, months `YYYY-MM`, times `HH:mm`. */

export const toDay = (iso: string): CalendarDate => parseDate(iso);

/** `undefined` stays uncontrolled, `null` is an empty value. */
export const toDayValue = (iso: string | null | undefined): CalendarDate | null | undefined =>
  iso === undefined ? undefined : iso === null ? null : parseDate(iso);

export const dayOf = (value: DateValue): string => toCalendarDate(value).toString();

export const monthOf = (value: DateValue): string => dayOf(value).slice(0, 7);

export const firstOfMonth = (month: string): CalendarDate => parseDate(`${month}-01`);

export const toTimeValue = (iso: string | null | undefined): Time | null | undefined =>
  iso === undefined ? undefined : iso === null ? null : parseTime(iso);

const pad = (part: number) => String(part).padStart(2, '0');

export const timeOf = (value: TimeValue): string => `${pad(value.hour)}:${pad(value.minute)}`;

/** A moment is a local date and time to the minute, ISO `YYYY-MM-DDTHH:mm`. */
export const toMomentValue = (iso: string | null | undefined): CalendarDateTime | null | undefined =>
  iso === undefined ? undefined : iso === null ? null : parseDateTime(iso);

export const momentOf = (value: CalendarDateTime): string => `${dayOf(value)}T${timeOf(value)}`;

/** The next minute on a `step` grid up or down from `minute`, wrapping within the hour. */
export function stepMinute(minute: number, step: number, direction: 1 | -1): number {
  const size = Math.max(1, Math.floor(step));
  const snapped = direction === 1 ? Math.floor(minute / size) * size + size : Math.ceil(minute / size) * size - size;
  const last = Math.floor(59 / size) * size;
  if (snapped > last) return 0;
  if (snapped < 0) return last;
  return snapped;
}

export type Band = { from: string; to: string; strong?: boolean };

/** How a day sits in the caller's bands: inside a weak or strong band, and whether it starts or ends one. */
export function bandAt(day: string, bands: readonly Band[] | undefined) {
  const band = bands?.find((each) => each.from <= day && day <= each.to);
  if (!band) return undefined;
  return { strength: band.strong ? ('strong' as const) : ('weak' as const), start: band.from === day, end: band.to === day };
}

/** What a screen reader hears beyond the date for a day: its unavailable reason, then the caller's note. */
export function noteFor(day: string, reason?: (day: string) => string | null | undefined, describe?: (day: string) => string | null | undefined) {
  return [reason?.(day), describe?.(day)].filter(Boolean).join('. ');
}

/** Today's ISO day: the caller's, or the platform's on first render. */
export function useToday(today: string | undefined, clock: DayClock) {
  const [platformToday] = useState(() => today ?? clock.today());
  return today ?? platformToday;
}
