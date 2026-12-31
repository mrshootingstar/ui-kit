import type { ReactNode, Ref } from 'react';
/**
 * A badge on a destination's icon. `label` is read after the destination's name, such as
 * "4 unread" in "Messages, 4 unread"; it is never shown. With a `count` the badge shows the
 * number (999+ above 999); without one it is a dot.
 */
export type DestinationBadge = {
    count?: number;
    label: string;
};
export type Destination = {
    id: string;
    label: string;
    icon: ReactNode;
    href: string;
    badge?: DestinationBadge;
    /** Read after the name as the link's accessible description, such as "Your progress and settings"; never shown. */
    description?: string;
};
export type NavigationProps = {
    /** Names the navigation landmark, such as "Main". */
    label: string;
    items: readonly Destination[];
    /** The id of the destination the reader is on; it is marked `aria-current="page"`. */
    current: string;
    /**
     * Client-side routing: called with a destination's id on a plain press, instead of loading
     * its `href`. Modified clicks (new tab, new window) keep the browser's own behaviour. Leave it
     * out to use real links, or a React Aria `RouterProvider` the app already has.
     */
    onNavigate?: (id: string) => void;
    /**
     * One destination after the list, such as the reader's own page: pinned to the foot of the rail
     * below a rule, or at the bar's trailing edge after a rule. It looks and routes like the items and
     * is current when `current` is its id, but it is not counted in the list. Its `id` and `href`
     * must differ from every item's.
     */
    footer?: Destination;
    /**
     * Makes the footer a button that opens a kit menu of commands, such as the reader's account with
     * Sign out: pass `Menu.Item` and `Menu.Section` elements. The footer keeps its look but is never
     * current and its `href` is not used; it is announced as a menu button.
     */
    footerMenu?: ReactNode;
    /** Runs the id of the footer menu's chosen item. */
    onFooterAction?: (id: string) => void;
    className?: string;
    ref?: Ref<HTMLElement>;
};
export type NavigationRailProps = NavigationProps & {
    /** Content above the destinations, such as a wordmark or a menu button; it is not a destination. */
    header?: ReactNode;
};
/** Three to five top destinations along the bottom of a compact screen, the footer counting as one. */
export declare function NavigationBar(props: NavigationProps): import("react").JSX.Element;
/** Three to seven top destinations down the side of a wide screen, with an optional header above them and an optional footer at the foot. */
export declare function NavigationRail(props: NavigationRailProps): import("react").JSX.Element;
