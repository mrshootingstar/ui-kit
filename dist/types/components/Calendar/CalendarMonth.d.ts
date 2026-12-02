import { type ReactNode } from 'react';
import { type Band } from './iso';
/** What the caller adds to each day of a month. */
export type DayLook = {
    /** The ISO day drawn with the today marker. */
    today: string;
    unavailableReason?: (day: string) => string | null | undefined;
    describeDay?: (day: string) => string | null | undefined;
    bands?: readonly Band[];
    /** Caller content inside the cell (MonthGrid). */
    renderDay?: (day: string) => ReactNode;
    /** Supplementary content shown while a pointer hovers the cell (MonthGrid). */
    preview?: (day: string) => ReactNode;
    onHoverDay?: () => void;
};
type Props = {
    look: DayLook;
    previousLabel: string;
    nextLabel: string;
};
/**
 * The one month view of the calendar family: a heading with month paging, the weekday row, the day
 * cells and a polite note line for the focused day. It renders inside a React Aria Calendar or
 * RangeCalendar, whose state it reads.
 */
export declare function CalendarMonth({ look, previousLabel, nextLabel }: Props): import("react").JSX.Element;
export {};
