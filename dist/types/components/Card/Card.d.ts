import { type ReactNode, type Ref } from 'react';
export type CardVariant = 'filled' | 'outlined' | 'secondary' | 'tertiary' | 'inverse';
/**
 * What pressing the whole card does: an action, or a destination when `href` is set. A button
 * action can be a toggle (`isSelected`, as in a set of choices); either kind can be disabled.
 */
export type CardAction = {
    label: string;
    onPress: () => void;
    href?: never;
    isSelected?: boolean;
    isDisabled?: boolean;
} | {
    label: string;
    href: string;
    onPress?: never;
    isSelected?: never;
    isDisabled?: boolean;
};
/**
 * A card the person can include or leave out, such as one tile of a set. Left out, it is an empty
 * slot: no fill, a dashed edge, a leading plus and the `empty` content, the whole tile one button.
 * Included, it is a filled card with a solid edge holding `children`, and a check badge in its top
 * end corner that leaves it out again. Focus follows the press to the other state's button.
 */
export type CardInclude = {
    isIncluded: boolean;
    onIncludedChange: (isIncluded: boolean) => void;
    /** What the empty slot shows, such as an icon, a name and a short second line. */
    empty: ReactNode;
    /** The empty slot's accessible name, such as "Add Notes"; it should contain the visible name. */
    addLabel: string;
    /** The check badge's accessible name, such as "Remove Notes". */
    removeLabel: string;
    isDisabled?: boolean;
};
export type CardProps = {
    variant?: CardVariant;
    /** Makes the card one of a set the person includes or leaves out; `action` is ignored while it is set. */
    include?: CardInclude;
    /**
     * The card's one primary action. It covers the whole card as a single target named by its
     * label; links and buttons inside the content stay separate targets above it, never nested in it.
     */
    action?: CardAction;
    children?: ReactNode;
    className?: string;
    ref?: Ref<HTMLElement>;
};
/** A group of related content on a surface-container tier, or on a tonal or inverse fill to stand apart. */
export declare function Card({ variant, include, action, children, className, ref }: CardProps): import("react").JSX.Element;
