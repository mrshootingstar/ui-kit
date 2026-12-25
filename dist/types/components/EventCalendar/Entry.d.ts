import type { ReactNode, Ref } from 'react';
import type { EventStatus } from './days';
/** One dated item the calendar and the agenda list. */
export type EventEntry = {
    id: string;
    /** The ISO day in the person's time zone. */
    day: string;
    /** The time as shown, such as "9:00 AM". */
    time: string;
    /** Minutes after midnight; orders the day's entries. */
    minutes: number;
    /** The first line; clamped to two lines in week columns and one in month cells. */
    title: string;
    /** One small mark per sub-target, such as account icons; past `maxMarks` they fold to "+N". */
    marks: readonly ReactNode[];
    /** The most urgent status across the entry's sub-targets. */
    status: EventStatus;
    /** The visible word for the status, such as "Needs attention" or "1 of 10 needs you". */
    statusLabel: string;
    /**
     * Marks an entry made by a repeating rule: the word, such as "Repeats", said after the status and
     * drawn as the repeat glyph (once only, when the status is already `projected`). Translate it.
     */
    repeats?: string;
    href?: string;
    /**
     * When the entry starts, as a local ISO date-time without an offset, such as `2026-12-09T09:30`; it places the
     * entry in the hour grid (`grid="hours"`), and should agree with `day` and `minutes`. Left out, the hour grid lists
     * the entry in its day's all-day row.
     */
    start?: string;
};
/** A status's glyph, decorative: the status word always sits beside it. */
export declare function StatusGlyph({ status, className }: {
    status: EventStatus;
    className?: string;
}): import("react").JSX.Element;
/** The default entry: time, title, marks and the status glyph with its word, as one link or button. */
export declare function DefaultEntry({ entry, maxMarks, onOpen, tabIndex, entryRef, onFocus, }: {
    entry: EventEntry;
    maxMarks: number;
    onOpen?: (id: string) => void;
    tabIndex: number;
    entryRef?: Ref<HTMLAnchorElement & HTMLButtonElement>;
    onFocus?: () => void;
}): import("react").JSX.Element;
