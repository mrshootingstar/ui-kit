import { type ReactNode, type Ref } from 'react';
export type ChipGroupProps = {
    /** The list's accessible name. */
    label: string;
    /** The chips, as kit `Chip` elements, in order. */
    children: ReactNode;
    /** The chips shown while folded; 4 by default. */
    maxVisible?: number;
    /** The fewest chips that fold; a group with fewer shows them all, so it never offers "+1 more". 6 by default. */
    foldFrom?: number;
    /** The fold button's text for the hidden count, "+N more" by default; translate it with the rest of the UI. */
    moreLabel?: (hidden: number) => string;
    /** The fold button's text while open; "Show fewer" by default. */
    lessLabel?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * A wrapping row of chips that folds a long set to its first few, with a text button that shows the rest in
 * place. The chips are a list; folded chips are not rendered, so assistive technology meets only what shows.
 */
export declare function ChipGroup({ label, children, maxVisible, foldFrom, moreLabel, lessLabel, className, ref }: ChipGroupProps): import("react").JSX.Element;
