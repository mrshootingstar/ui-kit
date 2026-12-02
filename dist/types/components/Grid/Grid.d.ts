import type { ReactNode, Ref } from 'react';
export type GridSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type GridProps = {
    /** The items, as `Grid.Item` elements, in reading order. */
    children: ReactNode;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * The 12-column page grid. Items align to shared column edges from 760px of container width
 * up; below that, and under any `[data-comfort]` ancestor, every item takes the full width in
 * DOM order.
 */
declare function GridRoot({ children, className, ref }: GridProps): import("react").JSX.Element;
export type GridItemProps = {
    /** Columns the item spans on a wide grid; 12 (the full width) by default. */
    span?: GridSpan;
    children?: ReactNode;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
declare function GridItem({ span, children, className, ref }: GridItemProps): import("react").JSX.Element;
export declare const Grid: typeof GridRoot & {
    Item: typeof GridItem;
};
export {};
