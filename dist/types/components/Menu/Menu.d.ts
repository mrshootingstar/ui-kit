import { type ReactNode, type Ref } from 'react';
export type MenuProps = {
    /** The kit Button or IconButton that opens the menu. */
    trigger: ReactNode;
    /** Names the menu; usually the trigger's label. */
    'aria-label'?: string;
    /** The commands, as `Menu.Item` and `Menu.Section` elements. */
    children: ReactNode;
    /** Runs the chosen item's `id`. */
    onAction?: (id: string) => void;
    /** `single` or `multiple` for checked items; `none` (the default) for commands. */
    selectionMode?: 'none' | 'single' | 'multiple';
    selectedKeys?: Iterable<string>;
    defaultSelectedKeys?: Iterable<string>;
    onSelectionChange?: (ids: Set<string>) => void;
    disabledKeys?: Iterable<string>;
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * Commands or settings behind a button. Arrow keys move, typing jumps to an item, Escape closes
 * and focus returns to the trigger. Set `selectionMode` for checked items.
 */
declare function MenuRoot({ trigger, isOpen, defaultOpen, onOpenChange, onAction, onSelectionChange, className, ref, ...rest }: MenuProps): import("react").JSX.Element;
export type MenuItemProps = {
    /** The item's id, reported by the menu's `onAction` and selection. */
    id: string;
    children: ReactNode;
    /** The text for typeahead when `children` is not plain text. */
    textValue?: string;
    isDisabled?: boolean;
    /** Runs when this item is chosen, beside the menu's `onAction`. */
    onAction?: () => void;
    icon?: ReactNode;
    /** A keyboard shortcut shown at the item's end, such as "Ctrl+S"; the app handles the key. */
    shortcut?: string;
    /**
     * Makes the item a real link (`<a role="menuitem">`) to this address. Choosing it follows the link,
     * through an app-wide React Aria `RouterProvider` if there is one, and still calls `onAction`.
     */
    href?: string;
    /**
     * With `href`: where the link opens. `_blank` opens a new tab, adds `rel="noopener noreferrer"`
     * (unless you set `rel`), draws an open-in-new arrow at the item's end and adds `newTabLabel` to its name.
     */
    target?: string;
    /** With `href`: the link's `rel`. */
    rel?: string;
    /** With `target="_blank"`: the visually hidden words read after the item's text. Default "opens in a new tab". */
    newTabLabel?: string;
    className?: string;
};
declare function Item({ children, icon, shortcut, className, textValue, href, target, rel, newTabLabel, ...rest }: MenuItemProps): import("react").JSX.Element;
export type MenuSectionProps = {
    id?: string;
    /** The section's visible title, which also names it. */
    title: ReactNode;
    /** The section's `Menu.Item` elements. */
    children: ReactNode;
    className?: string;
};
declare function Section({ title, children, className, ...rest }: MenuSectionProps): import("react").JSX.Element;
export declare const Menu: typeof MenuRoot & {
    Item: typeof Item;
    Section: typeof Section;
};
export {};
