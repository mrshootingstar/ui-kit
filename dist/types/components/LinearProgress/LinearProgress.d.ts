import type { Ref } from 'react';
export type LinearProgressProps = {
    value?: number;
    minValue?: number;
    maxValue?: number;
    /** An unknown amount: shown moving, never announced as zero. */
    isIndeterminate?: boolean;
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
export declare function LinearProgress({ label, valueText, className, ...rest }: LinearProgressProps): import("react").JSX.Element;
