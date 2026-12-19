import { type ReactNode, type Ref } from 'react';
import { type TextFieldProps as AriaTextFieldProps } from 'react-aria-components';
import { type FieldNaming, type TextInputHints } from '../../internal';
/** Name the field with `label`, or with `aria-labelledby` or `aria-label` when its label sits outside the field. */
export type TextFieldProps = Omit<AriaTextFieldProps, 'className' | 'children' | 'style' | 'aria-label' | 'aria-labelledby' | keyof TextInputHints> & FieldNaming & TextInputHints & {
    description?: ReactNode;
    error?: ReactNode;
    placeholder?: string;
    /** Fixed text before the value inside the field, such as a calling code; it also describes the input. */
    prefix?: ReactNode;
    /**
     * One IconButton on the trailing edge, inside the filled container and after the input in focus
     * order, such as a show-password toggle with `aria-pressed`. Disable it with the field.
     */
    trailing?: ReactNode;
    /** Text alternative for the required asterisk; translate it with the rest of the UI. */
    requiredLabel?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
export declare function TextField({ label, description, error, placeholder, prefix, trailing, requiredLabel, className, isInvalid, autoCapitalize, autoCorrect, spellCheck, ...rest }: TextFieldProps): import("react").JSX.Element;
