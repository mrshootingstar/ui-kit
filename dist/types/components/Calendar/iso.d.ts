import { type CalendarDate, type CalendarDateTime, type Time } from '@internationalized/date';
import type { DateValue, TimeValue } from 'react-aria-components';
import type { DayClock } from '../../ports';
/** The calendar family speaks ISO strings at its edge: days `YYYY-MM-DD`, months `YYYY-MM`, times `HH:mm`. */
export declare const toDay: (iso: string) => CalendarDate;
/** `undefined` stays uncontrolled, `null` is an empty value. */
export declare const toDayValue: (iso: string | null | undefined) => CalendarDate | null | undefined;
export declare const dayOf: (value: DateValue) => string;
export declare const monthOf: (value: DateValue) => string;
export declare const firstOfMonth: (month: string) => CalendarDate;
export declare const toTimeValue: (iso: string | null | undefined) => Time | null | undefined;
export declare const timeOf: (value: TimeValue) => string;
/** A moment is a local date and time to the minute, ISO `YYYY-MM-DDTHH:mm`. */
export declare const toMomentValue: (iso: string | null | undefined) => CalendarDateTime | null | undefined;
export declare const momentOf: (value: CalendarDateTime) => string;
/** The next minute on a `step` grid up or down from `minute`, wrapping within the hour. */
export declare function stepMinute(minute: number, step: number, direction: 1 | -1): number;
export type Band = {
    from: string;
    to: string;
    strong?: boolean;
};
/** How a day sits in the caller's bands: inside a weak or strong band, and whether it starts or ends one. */
export declare function bandAt(day: string, bands: readonly Band[] | undefined): {
    strength: "strong" | "weak";
    start: boolean;
    end: boolean;
} | undefined;
/** What a screen reader hears beyond the date for a day: its unavailable reason, then the caller's note. */
export declare function noteFor(day: string, reason?: (day: string) => string | null | undefined, describe?: (day: string) => string | null | undefined): string;
/** Today's ISO day: the caller's, or the platform's on first render. */
export declare function useToday(today: string | undefined, clock: DayClock): string;
