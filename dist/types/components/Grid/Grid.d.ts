import { type ReactNode, type Ref } from 'react';
export type GridSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
/** Columns an item spans on a medium grid (8 columns). */
export type GridMediumSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
/** Columns an item spans on a compact grid (4 columns). */
export type GridCompactSpan = 1 | 2 | 3 | 4;
/** The element the grid renders: a plain group, or a list whose items are list items. */
export type GridElement = 'div' | 'ul' | 'ol';
export type GridProps = {
    /** The items, as `Grid.Item` elements, in reading order. */
    children: ReactNode;
    /** `ul` or `ol` makes the grid a list for assistive technology and each `Grid.Item` a list item; `div` by default. */
    as?: GridElement;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * The page grid: 4 columns on a compact container, 8 from 552px (a medium window less its margins) and 12 from
 * 760px (an expanded one). Each item spans the full width at every step unless told otherwise. Under any
 * `[data-comfort]` ancestor every item takes the full width in DOM order.
 */
declare function GridRoot({ children, as: Track, className, ref }: GridProps): import("react").JSX.Element;
export type GridItemProps = {
    /** Columns the item spans on a wide grid (12 columns); 12, the full width, by default. */
    span?: GridSpan;
    /** Columns the item spans on a medium grid (8 columns); 8, the full width, by default. */
    spanMedium?: GridMediumSpan;
    /** Columns the item spans on a compact grid (4 columns); 4, the full width, by default. */
    spanCompact?: GridCompactSpan;
    children?: ReactNode;
    className?: string;
    /** The item's box; in a list grid, the box inside its list item. */
    ref?: Ref<HTMLDivElement>;
};
declare function GridItem({ span, spanMedium, spanCompact, children, className, ref }: GridItemProps): import("react").JSX.Element;
export declare const Grid: typeof GridRoot & {
    Item: typeof GridItem;
};
export {};
