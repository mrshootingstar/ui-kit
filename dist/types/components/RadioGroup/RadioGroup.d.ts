import type { ReactNode, Ref } from 'react';
export type RadioGroupProps = {
    label: ReactNode;
    /** The chosen item's `value`; `null` when none is chosen. */
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string) => void;
    orientation?: 'vertical' | 'horizontal';
    isDisabled?: boolean;
    isRequired?: boolean;
    isInvalid?: boolean;
    /** Form field name. */
    name?: string;
    id?: string;
    description?: ReactNode;
    error?: ReactNode;
    /** The choices, as `RadioGroup.Item` elements. */
    children: ReactNode;
    /** Text alternative for the required asterisk; translate it with the rest of the UI. */
    requiredLabel?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
declare function RadioGroupRoot({ label, description, error, children, requiredLabel, className, isInvalid, ...rest }: RadioGroupProps): import("react").JSX.Element;
export type RadioGroupItemProps = {
    /** The value the group reports when this item is chosen. */
    value: string;
    children: ReactNode;
    isDisabled?: boolean;
    id?: string;
    className?: string;
    ref?: Ref<HTMLLabelElement>;
};
/** One choice of a RadioGroup; the whole row is the target. */
declare function RadioGroupItem({ children, className, ...rest }: RadioGroupItemProps): import("react").JSX.Element;
/** An exclusive choice among a few options. */
export declare const RadioGroup: typeof RadioGroupRoot & {
    Item: typeof RadioGroupItem;
};
export {};
