import type { ReactNode, Ref } from 'react';
export type SliderProps = {
    /** The visible label; the current value shows at the row's end, formatted by `formatOptions`. */
    label: ReactNode;
    value?: number;
    defaultValue?: number;
    /** Each change while moving. */
    onChange?: (value: number) => void;
    /** The value where the person let go. */
    onChangeEnd?: (value: number) => void;
    minValue?: number;
    maxValue?: number;
    step?: number;
    formatOptions?: Intl.NumberFormatOptions;
    isDisabled?: boolean;
    /** Form field name. */
    name?: string;
    id?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/** One value picked along a range. Arrow keys, Page Up/Down, Home and End move the handle. */
export declare function Slider({ label, className, ...rest }: SliderProps): import("react").JSX.Element;
