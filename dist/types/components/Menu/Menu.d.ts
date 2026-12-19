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
    className?: string;
};
declare function Item({ children, icon, shortcut, className, textValue, ...rest }: MenuItemProps): import("react").JSX.Element;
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
