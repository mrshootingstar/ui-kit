import { useContext, useId, type ReactNode } from 'react';
import { Button as AriaButton, Calendar as AriaCalendar, DatePicker as AriaDatePicker, DatePickerStateContext, Group, useLocale } from 'react-aria-components';
import { DateFormatter, type CalendarDateTime } from '@internationalized/date';
import { cx, FieldLabel, FieldSupport, Mark, useMeasuredThemeBoundary } from '../../internal';
import { browserDayClock, browserThemeContainer } from '../../adapters';
import type { CalendarFirstDay } from './Calendar';
import { CalendarMonth, type DayLook } from './CalendarMonth';
import { TimeField } from './DateField';
import type { DateFieldBaseProps } from './DateField';
import { pickerClasses, PickerField, PickerPopover } from './PickerParts';
import { Segments } from './Segments';
import { momentOf, timeOf, toMomentValue, toTimeValue, useToday } from './iso';
import { LocaleScope } from './LocaleScope';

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

/** The time of the picker's pending value, typed in the popover under the month. */
function PopoverTime({ label, hourCycle, description }: { label: string; hourCycle?: 12 | 24; description: ReactNode }) {
  const state = useContext(DatePickerStateContext)!;
  return (
    <div className="kit-date-time-picker__time">
      <TimeField
        label={label}
        hourCycle={hourCycle}
        value={state.timeValue ? timeOf(state.timeValue) : null}
        onChange={(time) => {
          const next = toTimeValue(time);
          if (next) state.setTimeValue(next);
        }}
        description={description}
      />
    </div>
  );
}

const defaultDisplayParts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' };

/** The display figure's formatter options: the caller's parts (or the default ones), the hour cycle, and UTC, since the moment is a local time read as UTC. */
export function displayFormatOptions(displayFormat: Intl.DateTimeFormatOptions | undefined, hourCycle: 12 | 24 | undefined): Intl.DateTimeFormatOptions {
  const parts = { ...(displayFormat ?? defaultDisplayParts) };
  delete parts.timeZone;
  delete parts.timeZoneName;
  const setsCycle = parts.hourCycle !== undefined || parts.hour12 !== undefined;
  return {
    ...parts,
    timeZone: 'UTC',
    ...(hourCycle === undefined || setsCycle ? undefined : { hourCycle: hourCycle === 12 ? 'h12' : 'h23' }),
  };
}

type DisplayNaming = { labelId?: string; ariaLabel?: string; ariaLabelledby?: string };

/**
 * The display variant's button: the moment in large type, formatted for the locale. Its name is the
 * field's name (the drawn label, `aria-labelledby` or `aria-label`) followed by the moment, and it
 * references only elements that are rendered.
 */
function DisplayTrigger({
  placeholder,
  hourCycle,
  displayFormat,
  formatDisplay,
  naming,
}: Pick<DateTimePickerProps, 'hourCycle' | 'displayFormat' | 'formatDisplay'> & { placeholder: string; naming: DisplayNaming }) {
  const state = useContext(DatePickerStateContext)!;
  const { locale } = useLocale();
  const figureId = useId();
  const buttonId = useId();
  const name = naming.labelId ?? naming.ariaLabelledby ?? (naming.ariaLabel ? buttonId : undefined);
  const moment = state.value as CalendarDateTime | null;
  const figure = (value: CalendarDateTime) =>
    formatDisplay ? formatDisplay(momentOf(value)) : new DateFormatter(locale, displayFormatOptions(displayFormat, hourCycle)).format(value.toDate('UTC'));
  return (
    <Group className="kit-date-time-picker__bar">
      <AriaButton
        id={buttonId}
        className="kit-date-time-picker__trigger"
        aria-label={naming.labelId || naming.ariaLabelledby ? undefined : naming.ariaLabel}
        aria-labelledby={name ? `${name} ${figureId}` : figureId}
      >
        <span id={figureId} className="kit-date-time-picker__figure" data-placeholder={moment ? undefined : ''}>
          {moment ? figure(moment) : placeholder}
        </span>
        <Mark kind="chevron" className="kit-date-picker__chevron" />
      </AriaButton>
    </Group>
  );
}

/**
 * One moment, a day and a time to the minute, with a month and a time field in its popover (React Aria
 * `DatePicker` at minute granularity). `variant="display"` shows the moment as a large figure on a
 * filled bar, the screen's lead figure, which opens the picker.
 */
export function DateTimePicker({
  label,
  description,
  error,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  hourCycle,
  variant = 'field',
  size = 'default',
  descriptionPlacement = 'below',
  placeholder = 'Choose a date and time',
  displayFormat,
  formatDisplay,
  today,
  firstDayOfWeek,
  calendarLabel = 'Show calendar',
  previousLabel = 'Previous month',
  nextLabel = 'Next month',
  timeLabel = 'Time',
  isInvalid,
  requiredLabel = 'required',
  className,
  ...rest
}: DateTimePickerProps) {
  const [anchorRef, boundary, isMeasured] = useMeasuredThemeBoundary<HTMLSpanElement>(browserThemeContainer);
  const look: DayLook = { today: useToday(today, browserDayClock) };
  const labelId = useId();
  return (
    <LocaleScope locale={rest.locale}>
      <AriaDatePicker<CalendarDateTime>
        {...rest}
        granularity="minute"
        hourCycle={hourCycle}
        shouldCloseOnSelect={false}
        value={toMomentValue(value)}
        defaultValue={toMomentValue(defaultValue)}
        onChange={onChange && ((moment) => onChange(moment ? momentOf(moment) : null))}
        placeholderValue={toMomentValue(`${look.today}T00:00`)!}
        minValue={toMomentValue(minValue)}
        maxValue={toMomentValue(maxValue)}
        isInvalid={isInvalid || Boolean(error) || undefined}
        className={cx('kit-date-picker', 'kit-date-time-picker', 'kit-field', className)}
        data-variant={variant}
        data-size={variant === 'display' && size === 'compact' ? 'compact' : undefined}
        data-description={variant === 'display' && descriptionPlacement === 'inline' ? 'inline' : undefined}
      >
        <span ref={anchorRef} className="kit-date-picker__anchor" hidden />
        {variant === 'display' ? (
          <>
            {label !== undefined && (
              <span id={labelId} className="kit-date-time-picker__label">
                <FieldLabel classes={pickerClasses} isRequired={rest.isRequired} requiredLabel={requiredLabel}>
                  {label}
                </FieldLabel>
              </span>
            )}
            <DisplayTrigger
              placeholder={placeholder}
              hourCycle={hourCycle}
              displayFormat={displayFormat}
              formatDisplay={formatDisplay}
              naming={{ labelId: label !== undefined ? labelId : undefined, ariaLabel: rest['aria-label'], ariaLabelledby: rest['aria-labelledby'] }}
            />
          </>
        ) : (
          <PickerField label={label} isRequired={rest.isRequired} requiredLabel={requiredLabel} icon={undefined} calendarLabel={calendarLabel}>
            <Segments />
          </PickerField>
        )}
        <FieldSupport classes={pickerClasses} description={description} error={error} />
        <PickerPopover boundary={boundary} isMeasured={isMeasured}>
          <AriaCalendar<CalendarDateTime> firstDayOfWeek={firstDayOfWeek} className="kit-calendar">
            <CalendarMonth look={look} previousLabel={previousLabel} nextLabel={nextLabel} />
          </AriaCalendar>
          <PopoverTime label={timeLabel} hourCycle={hourCycle} description={description} />
        </PickerPopover>
      </AriaDatePicker>
    </LocaleScope>
  );
}
