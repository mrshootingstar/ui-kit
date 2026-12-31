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
/** Columns of a grid with `columns` at one window class: never fewer than 12. */
export type GridColumnCount = 12 | 16;
/** Column counts per window class; a class left out takes 12. A compact window always takes 12. */
export type GridClassColumns = {
    compact?: 12;
    medium?: GridColumnCount;
    expanded?: GridColumnCount;
};
/** `'12'`: 12 columns at every window class; or a count per class, never fewer than 12. */
export type GridColumns = '12' | GridClassColumns;
/**
 * Columns an item spans per window class, 1–12 at each, for a grid with `columns` (twelfths on a 12-column grid). Each
 * wins over `spanCompact`, `spanMedium` and `span`; on a default grid a span past the class's columns takes the full width.
 */
export type GridItemSpans = {
    compact?: GridSpan;
    medium?: GridSpan;
    expanded?: GridSpan;
};
export type GridProps = {
    /** The items, as `Grid.Item` elements, in reading order. */
    children: ReactNode;
    /** `ul` or `ol` makes the grid a list for assistive technology and each `Grid.Item` a list item; `div` by default. */
    as?: GridElement;
    /**
     * Opt-in: at least 12 columns at every window class instead of 4, 8 and 12, so a span means the same edge at every
     * width. `'12'` for 12 everywhere, or `{ medium, expanded }` for 16 on wider windows. The grid then draws its own
     * margins and per-class gutters, and stacks its items in DOM order when narrower than 20rem (320px at default text).
     */
    columns?: GridColumns;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * The page grid: 4 columns on a compact container, 8 from 34.5rem (552px at default text: a medium window less
 * its margins) and 12 from 47.5rem (760px: an expanded one), so larger text collapses the columns. Each item spans the full width at every step unless told otherwise. Under any
 * `[data-comfort]` ancestor every item takes the full width and one row, in DOM order. Items never
 * move out of DOM order to fill gaps, so the reading order is the visual order. With `columns`, 12 or more columns
 * at every class, measured with the grid's own margins at Material's window widths (37.5rem and 52.5rem).
 */
declare function GridRoot({ children, as: Track, columns, className, ref }: GridProps): import("react").JSX.Element;
export type GridItemProps = {
    /** Columns the item spans on a wide grid (12 columns); 12, the full width, by default. With `columns`, the full width of an expanded window. */
    span?: GridSpan;
    /** Columns the item spans on a medium grid (8 columns); 8, the full width, by default. With `columns`, in its columns, the full width by default. */
    spanMedium?: GridMediumSpan;
    /** Columns the item spans on a compact grid (4 columns); 4, the full width, by default. With `columns`, in its columns, the full width by default. */
    spanCompact?: GridCompactSpan;
    /**
     * Columns per window class, 1–12 at each, for a grid with `columns` (such as `{ compact: 6, medium: 4, expanded: 4 }`
     * in twelfths). Each wins over `spanCompact`, `spanMedium` and `span`; a class left out falls back to them.
     */
    spans?: GridItemSpans;
    /** Rows the item spans on a wide grid (12 columns); 1 by default. */
    rowSpan?: GridRowSpan;
    /** Rows the item spans on a medium grid (8 columns); 1 by default. A compact grid always gives each item one row. */
    rowSpanMedium?: GridRowSpan;
    /**
     * Opt-in: the item becomes a grid on the parent's own column lines over its span (`grid-template-columns: subgrid`),
     * gaps inherited, so `Grid.Item`s inside it sit on the page grid's edges. Under comfort it stacks like the grid.
     */
    subgrid?: boolean;
    children?: ReactNode;
    className?: string;
    /** The item's box; in a list grid, the box inside its list item. */
    ref?: Ref<HTMLDivElement>;
};
declare function GridItem(props: GridItemProps): import("react").JSX.Element;
export declare const Grid: typeof GridRoot & {
    Item: typeof GridItem;
};
export {};
