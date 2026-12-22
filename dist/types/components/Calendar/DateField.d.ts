import { type ReactNode, type Ref } from 'react';
import { type FieldNaming } from '../../internal';
/** Props every date and time field shares; name it with `label`, `aria-label` or `aria-labelledby`. */
export type DateFieldBaseProps = FieldNaming & {
    description?: ReactNode;
    error?: ReactNode;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    isRequired?: boolean;
    isInvalid?: boolean;
    autoFocus?: boolean;
    /** Form field name; the value is submitted as an ISO string. */
    name?: string;
    id?: string;
    /** Text alternative for the required asterisk; translate it with the rest of the UI. */
    requiredLabel?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
    /**
     * The BCP 47 locale for this field, such as `fr-FR`: its month and day names, first day of the week, date order and
     * 12- or 24-hour time. Inherited from the page (or an `I18nProvider` above) when left out. Changing it re-renders.
     */
    locale?: string;
};
export type DateFieldProps = DateFieldBaseProps & {
    /** The day (ISO `YYYY-MM-DD`); `null` when empty. */
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (day: string | null) => void;
    /** The first day that can be entered (ISO day). */
    minValue?: string;
    /** The last day that can be entered (ISO day). */
    maxValue?: string;
};
export type TimeFieldProps = DateFieldBaseProps & {
    /** The time of day (ISO `HH:mm`); `null` when empty. */
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (time: string | null) => void;
    /** 12- or 24-hour entry; the locale decides when it is left out. */
    hourCycle?: 12 | 24;
    /** The minute arrows step by this many minutes, such as 5 or 15; typed minutes stay as typed. */
    minuteStep?: number;
};
/** A filled field that enters one day, part by part with the keyboard (React Aria `DateField`). */
export declare function DateField({ label, description, error, value, defaultValue, onChange, minValue, maxValue, isInvalid, requiredLabel, className, ...rest }: DateFieldProps): import("react").JSX.Element;
/** A filled field that enters a time of day, part by part with the keyboard (React Aria `TimeField`). */
export declare function TimeField({ label, description, error, value, defaultValue, onChange, hourCycle, minuteStep, isInvalid, requiredLabel, className, ...rest }: TimeFieldProps): import("react").JSX.Element;
