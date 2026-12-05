import type { Ref } from 'react';
export type CircularProgressProps = {
    value?: number;
    minValue?: number;
    maxValue?: number;
    /** An unknown amount: shown turning, never announced as zero. */
    isIndeterminate?: boolean;
    id?: string;
    /** The accessible name; the page shows its own words beside the circle. */
    label: string;
    /** The value in words, as the page says it, such as "3 of 8 files". */
    valueText?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/** Determinate or indeterminate (`isIndeterminate`) circular progress, for compact places. */
export declare function CircularProgress({ label, valueText, className, ...rest }: CircularProgressProps): import("react").JSX.Element;
