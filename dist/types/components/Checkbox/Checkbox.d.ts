import type { ReactNode, Ref } from 'react';
export type CheckboxProps = {
    /** The visible label; the whole row is the target. */
    children: ReactNode;
    isSelected?: boolean;
    defaultSelected?: boolean;
    onChange?: (isSelected: boolean) => void;
    /** Neither on nor off, such as a parent of mixed children. */
    isIndeterminate?: boolean;
    isDisabled?: boolean;
    isRequired?: boolean;
    isInvalid?: boolean;
    /** Form field name and submitted value. */
    name?: string;
    value?: string;
    id?: string;
    className?: string;
    ref?: Ref<HTMLLabelElement>;
};
/** An independent yes/no choice. */
export declare function Checkbox({ children, className, ...rest }: CheckboxProps): import("react").JSX.Element;
