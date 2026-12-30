import { type ReactNode, type Ref } from 'react';
import { type FieldNaming } from '../../internal';
/** Name the rating with `label`, or with `aria-labelledby` or `aria-label` when its label sits elsewhere. */
export type RatingProps = FieldNaming & {
    /** How many choices the row holds. Default 5. */
    max?: number;
    /** The chosen value, 1 to `max`; `null` when none is chosen. */
    value?: number | null;
    defaultValue?: number | null;
    onChange?: (value: number) => void;
    /** The glyph of an unchosen item, such as an outlined shape. */
    icon: ReactNode;
    /** The glyph of a chosen item (and of every item up to it), such as the same shape filled. */
    selectedIcon: ReactNode;
    /** Each item's name, and the visible value text: default `${n} of ${max}`. Translate it with the rest of the UI. */
    valueText?: (n: number, max: number) => string;
    /** Shows the current value's text beside the row. */
    showValue?: boolean;
    description?: ReactNode;
    error?: ReactNode;
    isInvalid?: boolean;
    isDisabled?: boolean;
    /** Shows a stored rating: focusable and readable, but it cannot change. */
    isReadOnly?: boolean;
    isRequired?: boolean;
    /** Text alternative for the required asterisk; translate it with the rest of the UI. */
    requiredLabel?: string;
    /** Form field name. */
    name?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * A row of `max` icon choices, such as a star rating, on React Aria `RadioGroup` (horizontal).
 * Items up to the value show `selectedIcon`, the rest `icon`; hovering an item previews the value.
 */
export declare function Rating({ label, max, value, defaultValue, onChange, icon, selectedIcon, valueText, showValue, description, error, isInvalid, isDisabled, isReadOnly, requiredLabel, className, ...rest }: RatingProps): import("react").JSX.Element;
