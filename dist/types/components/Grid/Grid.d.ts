import { type ReactNode, type Ref } from 'react';
export type GridSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
/** Columns an item spans on a medium grid (8 columns). */
export type GridMediumSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
/** Columns an item spans on a compact grid (4 columns). */
export type GridCompactSpan = 1 | 2 | 3 | 4;
/**
 * Rows an item spans on a medium or expanded grid. Rows size to their content, so a tall item beside
 * stacked items spans as many rows as the items beside it.
 */
export type GridRowSpan = 1 | 2 | 3 | 4 | 5 | 6;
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
 * The page grid: 4 columns on a compact container, 8 from 34.5rem (552px at default text: a medium window less
 * its margins) and 12 from 47.5rem (760px: an expanded one), so larger text collapses the columns. Each item spans the full width at every step unless told otherwise. Under any
 * `[data-comfort]` ancestor every item takes the full width and one row, in DOM order. Items never
 * move out of DOM order to fill gaps, so the reading order is the visual order.
 */
declare function GridRoot({ children, as: Track, className, ref }: GridProps): import("react").JSX.Element;
export type GridItemProps = {
    /** Columns the item spans on a wide grid (12 columns); 12, the full width, by default. */
    span?: GridSpan;
    /** Columns the item spans on a medium grid (8 columns); 8, the full width, by default. */
    spanMedium?: GridMediumSpan;
    /** Columns the item spans on a compact grid (4 columns); 4, the full width, by default. */
    spanCompact?: GridCompactSpan;
    /** Rows the item spans on a wide grid (12 columns); 1 by default. */
    rowSpan?: GridRowSpan;
    /** Rows the item spans on a medium grid (8 columns); 1 by default. A compact grid always gives each item one row. */
    rowSpanMedium?: GridRowSpan;
    children?: ReactNode;
    className?: string;
    /** The item's box; in a list grid, the box inside its list item. */
    ref?: Ref<HTMLDivElement>;
};
declare function GridItem({ span, spanMedium, spanCompact, rowSpan, rowSpanMedium, children, className, ref, }: GridItemProps): import("react").JSX.Element;
export declare const Grid: typeof GridRoot & {
    Item: typeof GridItem;
};
export {};
