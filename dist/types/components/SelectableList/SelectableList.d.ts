import { type ReactNode, type Ref } from 'react';
/** How many rows can be chosen; several, each by its own checkbox. */
export type SelectableListSelectionMode = 'multiple';
/** Which way a closed row's open chevron points: `down` (the default), or `end`, toward the row's inline end (right, or left in right-to-left text); either way it points down while the row is open. */
export type SelectableListOpenIndicator = 'down' | 'end';
export type SelectableListProps = {
    /** Names the list for assistive technology. */
    label: string;
    /** Several rows can be chosen (the only mode today). */
    selectionMode?: SelectableListSelectionMode;
    /** The chosen rows' `id`s (controlled). */
    selectedKeys?: readonly string[];
    /** The rows chosen at first (uncontrolled). */
    defaultSelectedKeys?: readonly string[];
    /** Called with every chosen row's `id`, in the order they were chosen. */
    onSelectionChange?: (keys: string[]) => void;
    /** The open rows' `id`s (controlled). */
    expandedKeys?: readonly string[];
    /** The rows open at first (uncontrolled). */
    defaultExpandedKeys?: readonly string[];
    /** Called with every open row's `id`. */
    onExpandedChange?: (keys: string[]) => void;
    /** Lets several rows stay open at once; otherwise opening one closes the others. */
    allowsMultipleExpanded?: boolean;
    /** Turns off choosing on every row; the rows still open and their own buttons still work. */
    isDisabled?: boolean;
    /** `end` points each closed row's chevron toward the row's end, for rows that read as "more about this row"; it turns to point down while the row is open. */
    openIndicator?: SelectableListOpenIndicator;
    /** The rows, as `SelectableList.Item` elements. */
    children: ReactNode;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * A list whose rows are chosen by their own checkbox and open in place to show more, such as the
 * row's settings. Choosing and opening are separate targets, and the row's own buttons and fields
 * sit beside them, never inside another control.
 */
declare function SelectableListRoot({ label, selectedKeys, defaultSelectedKeys, onSelectionChange, expandedKeys, defaultExpandedKeys, onExpandedChange, allowsMultipleExpanded, isDisabled, openIndicator, children, className, ref, }: SelectableListProps): import("react").JSX.Element;
export type SelectableListItemProps = {
    /** Identifies the row for `selectedKeys` and `expandedKeys`. */
    id: string;
    /** The row's name, as plain text: it names both the checkbox and the open button, so include the name the summary shows. */
    textValue: string;
    /** Turns off choosing this row; it still opens and its own buttons still work. The list's `isDisabled` wins over `false`. */
    isDisabled?: boolean;
    /**
     * Whether the row has an open control. Left out, it follows the children: a row with a direct
     * `SelectableList.Panel` child opens; one without has no open control, and its summary takes the
     * row's full width. Set it when the panel sits inside a fragment or your own component.
     */
    isExpandable?: boolean;
    /** A `SelectableList.Summary`, then a `SelectableList.Panel` if the row opens. */
    children: ReactNode;
    className?: string;
    ref?: Ref<HTMLLIElement>;
};
/** One row: its checkbox at the start, then its summary and the open control, and the panel under them. */
declare function Item({ id, textValue, isDisabled, isExpandable, children, className, ref }: SelectableListItemProps): import("react").JSX.Element;
export type SelectableListSummaryProps = {
    /** What the closed row shows, such as a figure, the name, a count and a state; buttons here stay their own targets. */
    children: ReactNode;
    className?: string;
};
/** The row's always-visible part, followed by the open control that covers the rest of the row if the row opens. */
declare function Summary({ children, className }: SelectableListSummaryProps): import("react").JSX.Element;
export type SelectableListPanelProps = {
    /** Shown under the summary while the row is open, such as the row's settings, fields and actions. */
    children: ReactNode;
    className?: string;
};
/** The part an open row shows under its summary. */
declare function Panel({ children, className }: SelectableListPanelProps): import("react").JSX.Element;
export declare const SelectableList: typeof SelectableListRoot & {
    Item: typeof Item;
    Summary: typeof Summary;
    Panel: typeof Panel;
};
export {};
