import { type ReactNode } from 'react';
import type { CalendarFirstDay, DayRange } from './Calendar';
import type { DateFieldBaseProps } from './DateField';
/** Props both pickers share beside the field's own. */
type PickerProps = DateFieldBaseProps & {
    /** The first day that can be chosen (ISO day). */
    minValue?: string;
    /** The last day that can be chosen (ISO day). */
    maxValue?: string;
    /**
     * Days that can't be chosen: return the reason, which the calendar's note line shows and a screen
     * reader hears, or `null` for a day that can be chosen. Typing such a day marks the field invalid.
     */
    unavailableReason?: (day: string) => string | null | undefined;
    /** The ISO day drawn with the today marker; the platform's today when left out. */
    today?: string;
    firstDayOfWeek?: CalendarFirstDay;
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
    /** The mark on the button that opens the calendar; a chevron by default. */
    icon?: ReactNode;
    /** Names the button that opens the calendar; translate it with the rest of the UI. */
    calendarLabel?: string;
    /** Names the previous-month button; translate it with the rest of the UI. */
    previousLabel?: string;
    /** Names the next-month button; translate it with the rest of the UI. */
    nextLabel?: string;
    /** The ISO day the calendar opens on, and typing starts from, while there is no value; today when left out. */
    defaultFocusedDay?: string;
};
export type DatePickerProps = PickerProps & {
    /** The day (ISO `YYYY-MM-DD`); `null` when empty. */
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (day: string | null) => void;
};
export type DateRangePickerProps = Omit<PickerProps, 'name'> & {
    /** The range, both days inclusive; `null` when empty. */
    value?: DayRange | null;
    defaultValue?: DayRange | null;
    onChange?: (range: DayRange | null) => void;
    /**
     * Called on every edit with each end as typed or picked so far (`null` while empty), so an app can
     * keep a half-typed range; both ends `null` means cleared. `onChange` still reports only whole ranges.
     */
    onPartialChange?: (range: PartialDayRange) => void;
    /** Form field name of the start day. */
    startName?: string;
    /** Form field name of the end day. */
    endName?: string;
};
/** A range while it is edited: each end an ISO day, or `null` while empty. */
export type PartialDayRange = {
    start: string | null;
    end: string | null;
};
/** A filled date field with a calendar popover (React Aria `DatePicker`). Type the day, or pick it. */
export declare function DatePicker({ label, description, error, value, defaultValue, onChange, minValue, maxValue, unavailableReason, today, firstDayOfWeek, icon, calendarLabel, previousLabel, nextLabel, defaultFocusedDay, isInvalid, requiredLabel, className, ...rest }: DatePickerProps): import("react").JSX.Element;
/** A filled field with a start and an end day and a range calendar popover (React Aria `DateRangePicker`). */
export declare function DateRangePicker({ label, description, error, value, defaultValue, onChange, minValue, maxValue, unavailableReason, today, firstDayOfWeek, icon, calendarLabel, previousLabel, nextLabel, defaultFocusedDay, onPartialChange, isInvalid, requiredLabel, className, ...rest }: DateRangePickerProps): import("react").JSX.Element;
export {};
