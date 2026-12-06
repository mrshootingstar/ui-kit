import { type ReactNode, type Ref } from 'react';
import { type Selection } from 'react-aria-components';
export type MediaGridSelectionMode = 'none' | 'multiple';
export type MediaGridProps = {
    /** Names the grid, such as "Library". */
    label: string;
    /** `MediaGrid.Item` elements, as direct children (an array is fine), so select-all keeps their reading order. */
    children: ReactNode;
    /** `multiple` adds a check box to each item; `none` (default) only opens items. */
    selectionMode?: MediaGridSelectionMode;
    /** The chosen ids, in the order they were chosen. */
    selectedKeys?: readonly string[];
    defaultSelectedKeys?: readonly string[];
    /** The chosen ids after a change, in the order they were chosen: a new one is always last. */
    onSelectionChange?: (keys: string[]) => void;
    /** Shows each chosen item's place in the selection order in its check box instead of a check. */
    showOrder?: boolean;
    /** Opens an item, such as its details; on a press or Enter. */
    onAction?: (id: string) => void;
    /** Ids that cannot be chosen; they can still be focused and opened, and show their `disabledReason`. */
    disabledKeys?: readonly string[];
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
export type MediaGridItemProps = {
    /** The item's id, unique in the grid. */
    id: string;
    /** The item's name for typing to find it, such as the file name. */
    label: string;
    /** The picture: the caller's `img`, or a video's poster `img`; it is cropped to fill a square. */
    thumb: ReactNode;
    /** The caption's first line, such as the file name. */
    name?: ReactNode;
    /** The caption's second line, such as the size. */
    detail?: ReactNode;
    /** `video` draws a video mark on the picture; say "video" in `name` or `detail` too. */
    kind?: 'image' | 'video';
    /** Why the item cannot be chosen, shown in place of `detail` while it is in `disabledKeys`. */
    disabledReason?: ReactNode;
    /** A short status on the picture, such as "In this post": an opaque chip at the top end, read with the item. */
    status?: ReactNode;
    className?: string;
};
/** The new selection in choosing order: kept keys stay where they were, new ones follow in reading order. */
export declare function orderSelection(previous: readonly string[], next: Selection, all: readonly string[]): string[];
/**
 * A grid of picture and video thumbnails, such as a media library. Arrow keys move across the grid;
 * Enter or a press opens an item (`onAction`). With `selectionMode="multiple"` each item has a check box
 * and a chosen item a thick ring and a filled check (or its number with `showOrder`), never colour alone.
 */
declare function MediaGridRoot({ label, children, selectionMode, selectedKeys, defaultSelectedKeys, onSelectionChange, showOrder, onAction, disabledKeys, className, ref, }: MediaGridProps): import("react").JSX.Element;
declare function Item({ id, label, thumb, name, detail, kind, disabledReason, status, className }: MediaGridItemProps): import("react").JSX.Element;
export declare const MediaGrid: typeof MediaGridRoot & {
    Item: typeof Item;
};
export {};
