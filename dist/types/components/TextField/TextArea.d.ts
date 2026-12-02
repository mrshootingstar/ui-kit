import { type ReactNode, type Ref } from 'react';
import { type FieldNaming, type TextInputHints } from '../../internal';
/** Name the field with `label`, or with `aria-labelledby` or `aria-label` when its label sits outside the field. */
export type TextAreaProps = FieldNaming & TextInputHints & {
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    isRequired?: boolean;
    isInvalid?: boolean;
    maxLength?: number;
    /** Form field name. */
    name?: string;
    id?: string;
    description?: ReactNode;
    error?: ReactNode;
    placeholder?: string;
    /** Visible lines before the field scrolls or the reader resizes it. */
    rows?: number;
    /** Text alternative for the required asterisk; translate it with the rest of the UI. */
    requiredLabel?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/** A filled, multi-line text field: the TextField look with a resizable text area. */
export declare function TextArea({ label, description, error, placeholder, rows, requiredLabel, className, isInvalid, autoCapitalize, autoCorrect, spellCheck, ...rest }: TextAreaProps): import("react").JSX.Element;
