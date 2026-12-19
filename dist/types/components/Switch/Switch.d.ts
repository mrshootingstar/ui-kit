import type { ReactNode, Ref } from 'react';
export type SwitchProps = {
    /** The visible label; the whole row is the target. */
    children: ReactNode;
    isSelected?: boolean;
    defaultSelected?: boolean;
    onChange?: (isSelected: boolean) => void;
    isDisabled?: boolean;
    /** Form field name and submitted value. */
    name?: string;
    value?: string;
    id?: string;
    className?: string;
    ref?: Ref<HTMLLabelElement>;
};
/** A setting that takes effect at once. The label comes first, the track at the row's end. */
export declare function Switch({ children, className, ...rest }: SwitchProps): import("react").JSX.Element;
