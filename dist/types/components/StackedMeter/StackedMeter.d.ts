import { type Ref } from 'react';
/** The status roles, and the three brand accents for parts that are not a status. */
export type StackedMeterTone = 'success' | 'warning' | 'error' | 'neutral' | 'primary' | 'secondary' | 'tertiary';
/** Each segment's fill, so parts never differ by colour alone. `outline` draws the border only. */
export type StackedMeterPattern = 'solid' | 'hatch' | 'dots' | 'outline';
export type StackedMeterSegment = {
    id: string;
    /** The segment's name in the text line, such as "done". */
    label: string;
    /** A count; the kit works out the percents. Negative values count as 0. */
    value: number;
    tone: StackedMeterTone;
    pattern: StackedMeterPattern;
};
/** A segment as the text line shows it: its value as counted and its whole percent of the total. */
export type StackedMeterShare = StackedMeterSegment & {
    percent: number;
    /** The percent, formatted for the locale, such as "62%". */
    percentText: string;
    /** The value, formatted for the locale, such as "1,318". */
    valueText: string;
};
export type StackedMeterProps = {
    /** The accessible name of the bar, such as "Coverage of item 41". */
    label: string;
    /** 2 to 6 parts of one whole, in the order shown. */
    segments: readonly StackedMeterSegment[];
    /** One segment's words in the text line; the kit joins them with " · ". Default: "62% done 31". */
    formatLine?: (share: StackedMeterShare) => string;
    /** Shows the text line under the bar. Hidden, it still describes the bar to assistive technology. */
    showLine?: boolean;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * One bar split into named parts of a whole, each with its own pattern as well as its colour, and
 * an optional text line naming each part with its percent and count. The percents are worked out
 * here, so the bar and the line always agree and always sum to 100.
 */
export declare function StackedMeter({ label, segments, formatLine, showLine, className, ref }: StackedMeterProps): import("react").JSX.Element;
