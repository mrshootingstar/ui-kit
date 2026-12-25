import type { CalendarFirstDay } from './Calendar';
import type { DateFieldBaseProps } from './DateField';
/** `field`: the filled field with day and time segments. `display`: the moment as a large figure on a filled bar. */
export type DateTimePickerVariant = 'field' | 'display';
/** The display figure's size: `default` (display type) or `compact` (headline type and a slimmer bar, for a bar on a phone). */
export type DateTimePickerSize = 'default' | 'compact';
/** Where the description goes: `below` the field (default), or `inline` beside the display bar on one line, cut off with an ellipsis. */
export type DateTimePickerDescriptionPlacement = 'below' | 'inline';
export type DateTimePickerProps = DateFieldBaseProps & {
    /** The moment, a local date and time to the minute (ISO `YYYY-MM-DDTHH:mm`); `null` when empty. */
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (moment: string | null) => void;
    /** The earliest moment that can be chosen (ISO `YYYY-MM-DDTHH:mm`). */
    minValue?: string;
    /** The latest moment that can be chosen (ISO `YYYY-MM-DDTHH:mm`). */
    maxValue?: string;
    /** 12- or 24-hour entry and display; the locale decides when it is left out. */
    hourCycle?: 12 | 24;
    /** `field` (the default) or `display`, the moment as the screen's lead figure that opens the picker. */
    variant?: DateTimePickerVariant;
    /** The display figure's size; `display` variant only. */
    size?: DateTimePickerSize;
    /** `inline` puts the description beside the display bar on one line; `display` variant only. */
    descriptionPlacement?: DateTimePickerDescriptionPlacement;
    /** The display figure's text while there is no value, such as "Choose a time"; translate it. */
    placeholder?: string;
    /**
     * The parts and style of the display figure (`Intl.DateTimeFormatOptions`), in place of the default weekday, day,
     * short month, hour and minute; the locale still sets their order. `display` variant only. `hourCycle` applies
     * unless these options set `hourCycle` or `hour12`; `timeZone` and `timeZoneName` are ignored, since the moment
     * is a local time.
     */
    displayFormat?: Intl.DateTimeFormatOptions;
    /**
     * Writes the display figure's text itself, from the moment as in `value`, for a wording no locale gives, such as
     * "Mon 21 Dec, 7:15 PM". It wins over `displayFormat`, and `hourCycle` then sets only the time entry; the button's
     * name follows the figure. `display` variant only.
     */
    formatDisplay?: (value: string) => string;
    /** The ISO day drawn with the today marker; the platform's today when left out. */
    today?: string;
    firstDayOfWeek?: CalendarFirstDay;
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
    /** Names the field variant's button that opens the picker; translate it with the rest of the UI. */
    calendarLabel?: string;
    /** Names the previous-month button; translate it. */
    previousLabel?: string;
    /** Names the next-month button; translate it. */
    nextLabel?: string;
    /** Labels the time field inside the picker; translate it. */
    timeLabel?: string;
};
/** The display figure's formatter options: the caller's parts (or the default ones), the hour cycle, and UTC, since the moment is a local time read as UTC. */
export declare function displayFormatOptions(displayFormat: Intl.DateTimeFormatOptions | undefined, hourCycle: 12 | 24 | undefined): Intl.DateTimeFormatOptions;
/**
 * One moment, a day and a time to the minute, with a month and a time field in its popover (React Aria
 * `DatePicker` at minute granularity). `variant="display"` shows the moment as a large figure on a
 * filled bar, the screen's lead figure, which opens the picker.
 */
export declare function DateTimePicker({ label, description, error, value, defaultValue, onChange, minValue, maxValue, hourCycle, variant, size, descriptionPlacement, placeholder, displayFormat, formatDisplay, today, firstDayOfWeek, calendarLabel, previousLabel, nextLabel, timeLabel, isInvalid, requiredLabel, className, ...rest }: DateTimePickerProps): import("react").JSX.Element;
