import type { ReactNode, Ref } from 'react';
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
export type CardProps = {
    variant?: CardVariant;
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
export declare function Card({ variant, action, children, className, ref }: CardProps): import("react").JSX.Element;
