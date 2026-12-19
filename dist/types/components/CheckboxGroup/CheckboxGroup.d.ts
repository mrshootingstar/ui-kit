import type { ReactNode, Ref } from 'react';
export type CheckboxGroupProps = {
    /** The group's visible label and accessible name, in the same type role as a RadioGroup's. */
    label: ReactNode;
    /** The chosen items' `value`s. */
    value?: string[];
    defaultValue?: string[];
    onChange?: (value: string[]) => void;
    orientation?: 'vertical' | 'horizontal';
    isDisabled?: boolean;
    isRequired?: boolean;
    isInvalid?: boolean;
    /** Form field name. */
    name?: string;
    id?: string;
    description?: ReactNode;
    error?: ReactNode;
    /** The choices, as kit `Checkbox` elements, each with a `value` (and an optional `description`). */
    children: ReactNode;
    /** Text alternative for the required asterisk; translate it with the rest of the UI. */
    requiredLabel?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/** Several independent choices under one label: the label names the group, and its description describes it. */
export declare function CheckboxGroup({ label, description, error, children, requiredLabel, className, isInvalid, orientation, ...rest }: CheckboxGroupProps): import("react").JSX.Element;
