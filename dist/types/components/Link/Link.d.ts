import type { ReactNode, Ref } from 'react';
export type LinkProps = {
    href: string;
    /** Marks the link to the page (or step) the person is on. */
    'aria-current'?: 'page' | 'step' | 'location' | 'true';
    target?: string;
    rel?: string;
    /**
     * Opens `href` in a new tab (`target="_blank"`, `rel="noopener noreferrer"`, overriding `target`
     * and `rel`), draws an open-in-new arrow after the text and adds `newTabLabel` to the link's name.
     * An `iconEnd` you pass replaces the arrow.
     */
    isExternal?: boolean;
    /** With `isExternal`: the visually hidden words read after the link text. Default "opens in a new tab". */
    newTabLabel?: string;
    /** Called when followed, for analytics or client routing; the browser still follows `href`. */
    onPress?: () => void;
    isDisabled?: boolean;
    id?: string;
    iconStart?: ReactNode;
    iconEnd?: ReactNode;
    className?: string;
    children?: ReactNode;
    ref?: Ref<HTMLAnchorElement>;
};
/** Inline navigation inside running text: underlined, so it never relies on colour alone. */
export declare function Link({ iconStart, iconEnd, isExternal, newTabLabel, className, children, onPress, ...rest }: LinkProps): import("react").JSX.Element;
