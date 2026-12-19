import { type ReactNode, type Ref } from 'react';
export type ExpandableListProps = {
    /** Names the list for assistive technology. */
    label: string;
    /** The open row's `id`, or `null` for none (controlled). */
    expandedKey?: string | null;
    /** The row open at first (uncontrolled). */
    defaultExpandedKey?: string | null;
    /** Called with the newly open row's `id`, or `null` when the open row closes. */
    onExpandedChange?: (key: string | null) => void;
    /** The rows, as `ExpandableListItem` elements. */
    children: ReactNode;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/** A list whose rows open one at a time to show more, such as the row's primary action. */
export declare function ExpandableList({ label, expandedKey, defaultExpandedKey, onExpandedChange, children, className, ref }: ExpandableListProps): import("react").JSX.Element;
export type ExpandableListItemProps = {
    /** Identifies the row for `expandedKey`. */
    id: string;
    /** The row's name; the trigger's accessible name. */
    label: ReactNode;
    overline?: ReactNode;
    supporting?: ReactNode;
    /** Something small at the start, such as a `ListFigure`, an icon or an avatar. */
    leading?: ReactNode;
    /** A short status at the end, such as a `Badge` with an icon; never a second action. */
    trailing?: ReactNode;
    /** Marks the row for where the reader is now. */
    current?: boolean;
    /** Shown under the row's text while it is open, such as the screen's primary action. */
    children: ReactNode;
    className?: string;
    ref?: Ref<HTMLLIElement>;
    /** The row's trigger button, for moving focus to the row on arrival (`triggerRef.current.focus()`). */
    triggerRef?: Ref<HTMLButtonElement>;
};
/** One row of an ExpandableList: the whole row opens and closes the panel under its text. */
export declare function ExpandableListItem({ id, label, overline, supporting, leading, trailing, current, children, className, ref, triggerRef }: ExpandableListItemProps): import("react").JSX.Element;
