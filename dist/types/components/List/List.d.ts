import { type ReactNode, type Ref } from 'react';
import { type PrimaryAction } from '../../internal';
export type ListProps = {
    /** Names the list for assistive technology. */
    label: string;
    /** An ordered list (`ol`) when the order means something. */
    ordered?: boolean;
    /** The rows, as `ListItem` elements. */
    children: ReactNode;
    className?: string;
    ref?: Ref<HTMLOListElement & HTMLUListElement>;
};
/** A semantic list of rows. */
export declare function List({ label, ordered, children, className, ref }: ListProps): import("react").JSX.Element;
export type ListItemProps = {
    label: ReactNode;
    overline?: ReactNode;
    supporting?: ReactNode;
    /** Something small at the start: an icon, an avatar or a picture. */
    leading?: ReactNode;
    /** A short status at the end, such as a count; never a second action. */
    trailing?: ReactNode;
    /**
     * Makes the whole row one target. Its label is the accessible name, so include the row's
     * visible label in it; the supporting and trailing text describe it.
     */
    action?: PrimaryAction;
    /** Marks the row for where the reader is now. */
    current?: boolean;
    className?: string;
    ref?: Ref<HTMLLIElement>;
};
/** One row of a List: leading, text lines and trailing, read-only or one action as a whole. */
export declare function ListItem({ label, overline, supporting, leading, trailing, action, current, className, ref }: ListItemProps): import("react").JSX.Element;
