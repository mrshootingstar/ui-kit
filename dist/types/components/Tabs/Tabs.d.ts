import type { ReactNode, Ref } from 'react';
/** `primary` sits under a top app bar and switches main views; `secondary` splits the content within one view. */
export type TabsVariant = 'primary' | 'secondary';
export type TabsProps = {
    variant?: TabsVariant;
    /** The selected tab's `id`. */
    selectedKey?: string;
    defaultSelectedKey?: string;
    onSelectionChange?: (id: string) => void;
    disabledKeys?: Iterable<string>;
    isDisabled?: boolean;
    /** One `Tabs.List` and a `Tabs.Panel` for each of its tabs. */
    children: ReactNode;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
export type TabListProps = {
    /** Names the row of tabs, such as "Sections". */
    'aria-label'?: string;
    'aria-labelledby'?: string;
    /** The `Tabs.Tab` elements. */
    children: ReactNode;
    className?: string;
};
export type TabProps = {
    /** The tab's id; its panel takes the same `id`. */
    id: string;
    children: ReactNode;
    /** A number shown after the label, such as items waiting; it is read as part of the tab's name. */
    count?: number;
    isDisabled?: boolean;
    className?: string;
};
export type TabPanelProps = {
    /** The `id` of the tab that shows this panel. */
    id: string;
    children: ReactNode;
    className?: string;
};
/**
 * A badge after a tab link's label. `label` is read after the link's name, such as "2 need you" in
 * "Week, 2 need you", and is never shown. With a `count` the badge shows the number (999+ above 999);
 * without one it is a dot. `error` adds the error glyph as well as the error colour.
 */
export type TabLinkBadge = {
    label: string;
    count?: number;
    status?: 'neutral' | 'error';
};
/** A link destination in a `TabLinks` row. */
export type TabLink = {
    id: string;
    label: string;
    href: string;
    /** A number shown after the label; it is read as part of the link's name. */
    count?: number;
    /** A badge with its own words and tone, in place of `count`. */
    badge?: TabLinkBadge;
};
export type TabLinksProps = {
    /** Names the navigation landmark, such as "Review queue". */
    label: string;
    variant?: TabsVariant;
    items: readonly TabLink[];
    /** The id of the destination the reader is on; it is marked `aria-current="page"`. */
    current: string;
    /**
     * Client-side routing: called with a destination's id on a plain press, instead of loading its
     * `href`. Modified clicks (new tab, new window) keep the browser's own behaviour. Leave it out to
     * use real links, or a React Aria `RouterProvider` the app already has.
     */
    onNavigate?: (id: string) => void;
    /** Scrolls the current tab into view on mount and whenever `current` changes; on by default for `primary`. */
    keepCurrentInView?: boolean;
    /**
     * `auto` (the default) fades an edge that has more tabs past it and, on a fine pointer, shows a button
     * there that scrolls the row; the buttons are for pointers only, since Tab reaches every link.
     */
    overflowHint?: 'auto' | 'none';
    className?: string;
    ref?: Ref<HTMLElement>;
};
/**
 * Tabs that switch panels on one page. Arrow keys move between tabs and show their panels; Home and
 * End jump to the ends. The row scrolls sideways when it is too narrow.
 */
declare function TabsRoot({ variant, onSelectionChange, className, ...rest }: TabsProps): import("react").JSX.Element;
declare function List({ className, ...rest }: TabListProps): import("react").JSX.Element;
declare function Tab({ children, count, className, ...rest }: TabProps): import("react").JSX.Element;
declare function Panel({ className, ...rest }: TabPanelProps): import("react").JSX.Element;
export declare const Tabs: typeof TabsRoot & {
    List: typeof List;
    Tab: typeof Tab;
    Panel: typeof Panel;
};
/**
 * A tab row whose tabs are links to their own pages, inside a navigation landmark. The current one
 * is marked `aria-current="page"`; the browser's back button and new-tab clicks keep working.
 */
export declare function TabLinks({ label, variant, items, current, onNavigate, keepCurrentInView, overflowHint, className, ref }: TabLinksProps): import("react").JSX.Element;
export {};
