import { type ReactNode, type Ref } from 'react';
import { type ButtonProps as AriaButtonProps, type LinkProps as AriaLinkProps } from 'react-aria-components';
export type IconButtonVariant = 'standard' | 'tonal' | 'filled' | 'outlined';
type Shared = {
    icon: ReactNode;
    label: string;
    variant?: IconButtonVariant;
    className?: string;
};
type Restyled = 'className' | 'children' | 'style' | 'aria-label';
export type IconButtonActionProps = Shared & Omit<AriaButtonProps, Restyled> & {
    href?: never;
    ref?: Ref<HTMLButtonElement>;
};
export type IconButtonLinkProps = Shared & Omit<AriaLinkProps, Restyled> & {
    href: string;
    ref?: Ref<HTMLAnchorElement>;
};
export type IconButtonProps = IconButtonActionProps | IconButtonLinkProps;
export declare function IconButton({ ref, ...others }: IconButtonProps): import("react").JSX.Element;
export {};
