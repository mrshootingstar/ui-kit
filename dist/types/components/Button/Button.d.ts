import type { ReactNode, Ref } from 'react';
import { type ButtonProps as AriaButtonProps, type LinkProps as AriaLinkProps } from 'react-aria-components';
/** `secondary` is a filled button in the secondary colour, for a second brand colour stronger than `tonal`. */
export type ButtonVariant = 'filled' | 'tonal' | 'secondary' | 'danger' | 'outlined' | 'text';
/** `large` is the Material 3 Expressive medium size (56px tall) for one heavy action per screen, with the house corner. */
export type ButtonSize = 'default' | 'large';
type Shared = {
    variant?: ButtonVariant;
    size?: ButtonSize;
    iconStart?: ReactNode;
    iconEnd?: ReactNode;
    className?: string;
    children?: ReactNode;
    /** Marks the button or link as the current item in a set, such as `page` while the reader is on the page it opens. */
    'aria-current'?: boolean | 'page' | 'step' | 'location' | 'date' | 'time' | 'true' | 'false';
    /**
     * Read after the name as the accessible description, never shown. Written as a hidden element
     * referenced by `aria-describedby` (after any `aria-describedby` of the caller's), not as the
     * `aria-description` attribute, so every browser and screen reader reads it.
     */
    'aria-description'?: string;
};
type Restyled = 'className' | 'children' | 'style';
export type ButtonActionProps = Shared & Omit<AriaButtonProps, Restyled> & {
    href?: never;
    ref?: Ref<HTMLButtonElement>;
};
export type ButtonLinkProps = Shared & Omit<AriaLinkProps, Restyled> & {
    href: string;
    ref?: Ref<HTMLAnchorElement>;
};
export type ButtonProps = ButtonActionProps | ButtonLinkProps;
export declare function Button(props: ButtonProps): import("react").JSX.Element;
export {};
