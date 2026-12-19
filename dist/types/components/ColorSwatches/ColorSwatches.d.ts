import { type Ref } from 'react';
import { type FieldNaming } from '../../internal';
/** One colour on offer. `color` and `onColor` are any CSS colour, such as a custom property. */
export type Swatch = {
    id: string;
    /** The colour's name, read by screen readers and shown in a tooltip. */
    label: string;
    /** The swatch fill. */
    color: string;
    /** The check mark's colour on this fill; it needs 3:1 against `color`. */
    onColor?: string;
};
/** Name the picker with `label`, or with `aria-labelledby` or `aria-label` when its label sits elsewhere. */
export type ColorSwatchesProps = FieldNaming & {
    swatches: readonly Swatch[];
    /** The chosen swatch's `id`. */
    value?: string;
    defaultValue?: string;
    onChange?: (id: string) => void;
    isDisabled?: boolean;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * Pick one colour from a small fixed set of named, square swatches. Arrow keys move between
 * swatches, Space or Enter picks one; the chosen one shows a check mark and a thicker outline.
 */
export declare function ColorSwatches({ label, swatches, value, defaultValue, onChange, isDisabled, className, ref, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy, }: ColorSwatchesProps): import("react").JSX.Element;
