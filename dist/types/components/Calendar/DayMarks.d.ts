import type { ReactNode } from 'react';
/**
 * A mark's status, shown by the glyph's shape as well as its colour: a ring (neutral), a half-filled ring
 * (draft, an unfinished item), a dot (success), a triangle (warning) or a square (error).
 */
export type DayMarkStatus = 'neutral' | 'draft' | 'success' | 'warning' | 'error';
export type DayMark = {
    /** The short visible text, such as a time. */
    text: string;
    /** A small decorative icon before the text, such as the item's channel. */
    icon?: ReactNode;
    status?: DayMarkStatus;
    /** A recurring item: a repeat glyph after the text. Say "repeats" in `describeDay`. */
    repeats?: boolean;
    /**
     * A planned occurrence that is not yet a real item: a dashed outline in place of the status glyph, in
     * lower emphasis. Collapsed to glyphs, it is a thin ring. Say "planned" in `describeDay`.
     */
    projected?: boolean;
};
export type DayMarksProps = {
    items: readonly DayMark[];
    /** The most marks drawn; the rest are counted by `more`. 3 by default. */
    max?: number;
    /** The count of marks not drawn, such as "+2"; translate it with the rest of the UI. */
    more?: (hidden: number) => string;
    className?: string;
};
/**
 * A compact list of a day's items inside a `MonthGrid` cell, returned from `renderDay`: each a status
 * glyph, an optional icon and a short text, then a count of the rest. In a narrow month grid the marks
 * collapse to their glyphs. Visual only, like all `renderDay` content: say the same with `describeDay`.
 * The texts are drawn as generated content, so the day button's name (its date and `describeDay`) is
 * not checked against them as visible label text.
 */
export declare function DayMarks({ items, max, more, className }: DayMarksProps): import("react").JSX.Element;
