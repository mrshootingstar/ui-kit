import { type ReactNode, type Ref } from 'react';
export type CheckboxProps = {
    /** The visible label; the whole row is the target. */
    children: ReactNode;
    /** A second line under the label explaining the choice, tied by `aria-describedby`; it stays readable when disabled. */
    description?: ReactNode;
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
/**
 * An independent yes/no choice. With `description`, a column holds the checkbox and the line under it;
 * `className` and `ref` stay on the checkbox.
 */
export declare function Checkbox({ children, description, className, ...rest }: CheckboxProps): import("react").JSX.Element;
