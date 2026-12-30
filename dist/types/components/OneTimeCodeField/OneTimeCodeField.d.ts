import { type ReactNode, type Ref } from 'react';
import type { FieldNaming } from '../../internal';
/** Name the field with `label`, or with `aria-labelledby` or `aria-label` when its label sits outside it. */
export type OneTimeCodeFieldProps = FieldNaming & {
    /** How many digits the code has. */
    length: number;
    /** The digits entered so far. */
    value?: string;
    defaultValue?: string;
    /** Called with the digits after each edit; other characters are dropped and the code is cut to `length`. */
    onChange?: (code: string) => void;
    /** Called once each time the code reaches `length` digits. */
    onComplete?: (code: string) => void;
    description?: ReactNode;
    error?: ReactNode;
    isRequired?: boolean;
    isDisabled?: boolean;
    autoFocus?: boolean;
    name?: string;
    /** Text alternative for the required asterisk; translate it with the rest of the UI. */
    requiredLabel?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * One filled field for a short numeric code sent by text message or email: the platform's one-time-code
 * autofill and a numeric keyboard, and pasted codes keep only their digits, so "123-456" fills it.
 */
export declare function OneTimeCodeField({ length, value, defaultValue, onChange, onComplete, className, ...rest }: OneTimeCodeFieldProps): import("react").JSX.Element;
