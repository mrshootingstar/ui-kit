import { type ReactNode, type Ref } from 'react';
import { type FieldNaming } from '../../internal';
/**
 * A filled field around a real `<select>` of `NativeSelect.Option`s, so phones open their own picker.
 * Name it with `label`, `aria-label` or `aria-labelledby`. It imports no listbox or popover code, so a
 * route that uses it carries only this field (#85).
 */
export type NativeSelectProps = FieldNaming & {
    /** The options, as `Select.Option` elements. */
    children: ReactNode;
    /** The chosen option's `value`. */
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    description?: ReactNode;
    error?: ReactNode;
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
/** A real `<select>` in the filled field. Its markup uses only kit classes and data hooks, so plain DOM can reproduce it. */
export declare function NativeSelectField({ label, description, error, children, value, defaultValue, onChange, isDisabled, isRequired, isInvalid, name, id, requiredLabel, className, ref, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy, }: NativeSelectProps & {
    requiredLabel: string;
}): import("react").JSX.Element;
declare function NativeSelectRoot({ requiredLabel, ...props }: NativeSelectProps): import("react").JSX.Element;
export type SelectOptionProps = {
    /** The option's value, reported by the native select's `onChange`. */
    value: string;
    children: string;
    isDisabled?: boolean;
    /** The language of the option's text, such as "de" in a language picker (WCAG 3.1.2). */
    lang?: string;
};
/** One option of a NativeSelect (or of `Select native`): a real `<option>`, drawn by the platform's picker. */
export declare function SelectOption({ value, children, isDisabled, lang }: SelectOptionProps): import("react").JSX.Element;
export declare const NativeSelect: typeof NativeSelectRoot & {
    Option: typeof SelectOption;
};
export {};
