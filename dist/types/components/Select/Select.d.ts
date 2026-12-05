import { type ReactNode, type Ref } from 'react';
import { SelectOption, type NativeSelectProps } from './NativeSelect';
/** The listbox form: a popover list of `Select.Item`s, styled by the kit. */
export type SelectListProps = {
    native?: false;
    label: ReactNode;
    description?: ReactNode;
    error?: ReactNode;
    /** The options, as `Select.Item` elements. */
    children: ReactNode;
    /** Shown while nothing is chosen. */
    placeholder?: string;
    /** The chosen item's `id`; `null` when none is chosen. */
    selectedKey?: string | null;
    defaultSelectedKey?: string;
    onSelectionChange?: (id: string | null) => void;
    disabledKeys?: Iterable<string>;
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
    isDisabled?: boolean;
    isRequired?: boolean;
    isInvalid?: boolean;
    /** Form field name. */
    name?: string;
    id?: string;
    /** Text alternative for the required asterisk; translate it with the rest of the UI. */
    requiredLabel?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/** The native form of Select: NativeSelect's props with `native: true`. */
export type SelectNativeProps = NativeSelectProps & {
    native: true;
};
export type SelectProps = SelectListProps | SelectNativeProps;
declare function SelectRoot({ requiredLabel, ...props }: SelectProps): import("react").JSX.Element;
export type SelectItemProps = {
    /** The option's id, reported by the select's `onSelectionChange`. */
    id: string;
    children: ReactNode;
    /** The text for typeahead and the closed field when `children` is not plain text. */
    textValue?: string;
    isDisabled?: boolean;
    className?: string;
};
/** One option of a Select. Its text is its accessible name and its typeahead value. */
declare function SelectItem({ children, className, textValue, ...rest }: SelectItemProps): import("react").JSX.Element;
/**
 * A filled field that opens a list of options; `native` puts a real `<select>` inside for the platform's own picker.
 * `Select` carries both forms; use `NativeSelect` when only the native one is needed, so the listbox and popover stay out of the bundle.
 */
export declare const Select: typeof SelectRoot & {
    Item: typeof SelectItem;
    Option: typeof SelectOption;
};
export {};
