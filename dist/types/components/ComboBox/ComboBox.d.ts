import { type ReactNode, type Ref } from 'react';
import { type FieldNaming, type TextInputHints } from '../../internal';
/**
 * Name the field with `label`, or with `aria-labelledby` or `aria-label` when its label sits outside
 * the field.
 */
export type ComboBoxProps = FieldNaming & TextInputHints & {
    /** The options, as `ComboBox.Item` and `ComboBox.Section` elements. */
    children: ReactNode;
    description?: ReactNode;
    /** Replaces the description while the field is invalid. */
    error?: ReactNode;
    placeholder?: string;
    /** The typed text. */
    inputValue?: string;
    defaultInputValue?: string;
    onInputChange?: (value: string) => void;
    /** The chosen item's `id`; `null` when none is chosen. */
    selectedKey?: string | null;
    defaultSelectedKey?: string;
    onSelectionChange?: (id: string | null) => void;
    /** Keeps typed text that matches no item when the field loses focus, instead of restoring the chosen item's text. */
    allowsCustomValue?: boolean;
    /**
     * `contains` (the default) shows the items whose text contains the typed text. `none` shows every
     * item as given, for results the caller filters itself, such as a remote search.
     */
    filter?: 'contains' | 'none';
    /**
     * What opens the list besides the button and ArrowDown: `input` (React Aria's default) when the
     * person types, `focus` as soon as the field gets focus, such as for a short list of saved entries,
     * and `manual` only through the button or the keyboard.
     */
    menuTrigger?: 'input' | 'focus' | 'manual';
    /** Results are on their way: a spinner shows in the field and, with no items yet, `loadingText` in the list. */
    isLoading?: boolean;
    /** Shown in the open list while loading with no items yet; translate it with the rest of the UI. */
    loadingText?: ReactNode;
    /** Shown in the open list when no item matches; translate it with the rest of the UI. */
    emptyText?: ReactNode;
    disabledKeys?: Iterable<string>;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    isRequired?: boolean;
    isInvalid?: boolean;
    /** Form field name; the chosen id is submitted, or the typed text with `allowsCustomValue`. */
    name?: string;
    id?: string;
    autoFocus?: boolean;
    /** Text alternative for the required asterisk; translate it with the rest of the UI. */
    requiredLabel?: string;
    /** Names the button that opens the list; translate it with the rest of the UI. */
    openLabel?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * A filled text field with a list of suggestions. Typing filters the list, arrow keys move through it,
 * Enter picks and Escape closes. The list portals into the nearest theme boundary.
 */
declare function ComboBoxRoot({ label, children, description, error, placeholder, onSelectionChange, filter, isLoading, loadingText, emptyText, isInvalid, requiredLabel, openLabel, autoCapitalize, autoCorrect, spellCheck, className, ...rest }: ComboBoxProps): import("react").JSX.Element;
export type ComboBoxItemProps = {
    /** The item's id, reported by the field's `onSelectionChange`. */
    id: string;
    children: ReactNode;
    /** The text for filtering and for the field once chosen, when `children` is not plain text. */
    textValue?: string;
    isDisabled?: boolean;
    className?: string;
};
/** One suggestion. Its children may be rich content; give it `textValue` then. */
declare function Item({ children, className, textValue, ...rest }: ComboBoxItemProps): import("react").JSX.Element;
export type ComboBoxSectionProps = {
    id?: string;
    /** A header row that also names the group, such as where its results come from. */
    title?: ReactNode;
    /** Names the group when it has no `title`. */
    'aria-label'?: string;
    /** The section's `ComboBox.Item` elements. */
    children: ReactNode;
    className?: string;
};
/** A group of suggestions, set apart from the next group by a divider. */
declare function Section({ title, children, className, ...rest }: ComboBoxSectionProps): import("react").JSX.Element;
export declare const ComboBox: typeof ComboBoxRoot & {
    Item: typeof Item;
    Section: typeof Section;
};
export {};
