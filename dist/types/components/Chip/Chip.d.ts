import type { ReactNode, Ref } from 'react';
type Shared = {
    iconStart?: ReactNode;
    iconEnd?: ReactNode;
    className?: string;
    children?: ReactNode;
    isDisabled?: boolean;
    id?: string;
};
/** A filter chip: a toggle that shows a check mark while selected. */
export type FilterChipProps = Shared & {
    kind: 'filter';
    isSelected?: boolean;
    defaultSelected?: boolean;
    onChange?: (isSelected: boolean) => void;
    ref?: Ref<HTMLButtonElement>;
};
/** An assist chip: a compact action. */
export type AssistChipProps = Shared & {
    kind: 'assist';
    onPress?: () => void;
    href?: never;
    ref?: Ref<HTMLButtonElement>;
};
/** A link chip: a compact destination. */
export type LinkChipProps = Shared & {
    kind: 'link';
    href: string;
    target?: string;
    rel?: string;
    /** Called when followed; the browser still follows `href`. */
    onPress?: () => void;
    ref?: Ref<HTMLAnchorElement>;
};
/**
 * `primary` and `tertiary` are tags, not states: a current item or a feature, in a brand role's colours.
 * `projected` is something planned but not yet real, such as an upcoming date: a dashed outline, no fill.
 */
export type ChipStatus = 'neutral' | 'success' | 'warning' | 'error' | 'primary' | 'tertiary' | 'projected';
/** A status chip: not interactive; it shows a state as an icon and a word in a status role's colours. */
export type StatusChipProps = {
    kind: 'status';
    status?: ChipStatus;
    /** Decorative; the word carries the meaning, never the colour or icon alone. */
    icon?: ReactNode;
    children: ReactNode;
    className?: string;
    id?: string;
    ref?: Ref<HTMLSpanElement>;
};
export type ChipProps = FilterChipProps | AssistChipProps | LinkChipProps | StatusChipProps;
/** A compact filter, action or link, or a non-interactive status. An interactive chip sits inside a full-height target. */
export declare function Chip(props: ChipProps): import("react").JSX.Element;
export {};
