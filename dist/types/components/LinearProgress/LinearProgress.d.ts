import type { Ref } from 'react';
/** How an unknown amount moves: one bar sweeping across, or the theme's colours flowing along the whole track. */
export type LinearProgressIndeterminateStyle = 'sweep' | 'flow';
export type LinearProgressProps = {
    value?: number;
    minValue?: number;
    maxValue?: number;
    /** An unknown amount: shown moving, never announced as zero. */
    isIndeterminate?: boolean;
    /** `flow` suits an answer being written or searched for. Used only while `isIndeterminate`. */
    indeterminateStyle?: LinearProgressIndeterminateStyle;
    id?: string;
    /** The accessible name; the page shows its own words beside the bar. */
    label: string;
    /** The value in words, as the page says it, such as "12 of 30 lessons". */
    valueText?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * Determinate or indeterminate (`isIndeterminate`) linear progress. An unknown amount is never
 * announced as zero: it is indeterminate.
 */
export declare function LinearProgress({ label, valueText, indeterminateStyle, className, ...rest }: LinearProgressProps): import("react").JSX.Element;
