import { type ReactNode, type Ref } from 'react';
import { type ButtonProps as AriaButtonProps, type LinkProps as AriaLinkProps } from 'react-aria-components';
type Shared = {
    icon: ReactNode;
    label: string;
    variant?: 'standard' | 'tonal' | 'filled' | 'outlined';
    className?: string;
};
type Restyled = 'className' | 'children' | 'style' | 'aria-label';
type ActionProps = Shared & Omit<AriaButtonProps, Restyled> & {
    href?: never;
    ref?: Ref<HTMLButtonElement>;
};
type LinkProps = Shared & Omit<AriaLinkProps, Restyled> & {
    href: string;
    ref?: Ref<HTMLAnchorElement>;
};
/**
 * IconButton without the hover and focus tooltip, in its own module: it imports no tooltip or overlay
 * code, so a page whose icon buttons are all tooltip-free does not ship React Aria's tooltip (#93).
 * The `label` stays the accessible name.
 */
export type TooltiplessIconButtonProps = ActionProps | LinkProps;
type WithoutRef<T> = T extends unknown ? Omit<T, 'ref'> : never;
type Variant = NonNullable<Shared['variant']>;
/** IconButton's count badge (#195), handed to the shared control without changing its props. */
export declare const IconButtonBadgeContext: import("react").Context<{
    count?: number;
    max?: number;
}>;
/** IconButton's toggle state (#193), `isSelected`, handed to the shared control without changing its props. */
export declare const IconButtonToggleContext: import("react").Context<boolean | undefined>;
/**
 * The icon button itself, shared with IconButton, which wraps it in a tooltip trigger. Its props mirror
 * IconButton's (declared here so neither module imports the other's types); IconButton passing its
 * props in keeps the two in step at compile time. Each wrapper resolves the variant and writes it as
 * `data-variant`.
 */
export declare function IconButtonControl({ controlRef, ...props }: WithoutRef<Omit<ActionProps, 'variant'> | Omit<LinkProps, 'variant'>> & {
    'data-variant': Variant;
    controlRef: Ref<HTMLElement> | undefined;
}): import("react").JSX.Element;
export declare function TooltiplessIconButton({ ref, variant, ...props }: TooltiplessIconButtonProps): import("react").JSX.Element;
export {};
