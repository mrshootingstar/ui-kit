import { useContext, useEffect, useRef, type ReactNode } from 'react';
import {
  Button as AriaButton,
  Calendar as AriaCalendar,
  DatePicker as AriaDatePicker,
  DateRangePicker as AriaDateRangePicker,
  DateRangePickerStateContext,
  Dialog,
  Group,
  Popover,
  RangeCalendar as AriaRangeCalendar,
  type DateValue,
} from 'react-aria-components';
import type { CalendarDate } from '@internationalized/date';
import { cx, FieldLabel, FieldSupport, Mark, useMeasuredThemeBoundary, type FieldClasses } from '../../internal';
import { browserDayClock, browserThemeContainer } from '../../adapters';
import type { CalendarFirstDay, DayRange } from './Calendar';
import { CalendarMonth, type DayLook } from './CalendarMonth';
import type { DateFieldBaseProps } from './DateField';
import { Segments } from './Segments';
import { dayOf, toDay, toDayValue, useToday } from './iso';

const pickerClasses: FieldClasses = {
  label: 'kit-date-picker__label',
  required: 'kit-date-picker__required',
  description: 'kit-date-picker__description',
  error: 'kit-date-picker__error',
};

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
export type PartialDayRange = { start: string | null; end: string | null };

/** Reports the range picker's ends after each edit, never on the first render. */
function PartialRange({ onPartialChange }: { onPartialChange: (range: PartialDayRange) => void }) {
  const state = useContext(DateRangePickerStateContext);
  const start = state?.value.start ? dayOf(state.value.start) : null;
  const end = state?.value.end ? dayOf(state.value.end) : null;
  const last = useRef({ start, end });
  useEffect(() => {
    if (last.current.start === start && last.current.end === end) return;
    last.current = { start, end };
    onPartialChange({ start, end });
  }, [start, end, onPartialChange]);
  return null;
}

const unavailable = (reason: PickerProps['unavailableReason']) => reason && ((date: DateValue) => Boolean(reason(dayOf(date))));

/** The filled container with the segments and the button that opens the calendar. */
function PickerField({ label, isRequired, requiredLabel, icon, calendarLabel, children }: {
  label: ReactNode;
  isRequired?: boolean;
  requiredLabel: string;
  icon: ReactNode;
  calendarLabel: string;
  children: ReactNode;
}) {
  return (
    <Group className={cx('kit-date-picker__container', 'kit-field__container')}>
      <div className="kit-date-picker__value">
        {label !== undefined && (
          <FieldLabel classes={pickerClasses} isRequired={isRequired} requiredLabel={requiredLabel}>
            {label}
          </FieldLabel>
        )}
        <div className="kit-date-picker__inputs">{children}</div>
      </div>
      <AriaButton className="kit-date-picker__button" aria-label={calendarLabel}>
        {icon ?? <Mark kind="chevron" className="kit-date-picker__chevron" />}
      </AriaButton>
    </Group>
  );
}

/** The calendar popover, portalled into the field's theme boundary once that is measured. */
function PickerPopover({ boundary, isMeasured, children }: { boundary: Element | undefined; isMeasured: boolean; children: ReactNode }) {
  if (!isMeasured) return null;
  return (
    <Popover className="kit-date-picker__popover" offset={0} placement="bottom start" UNSTABLE_portalContainer={boundary}>
      <Dialog className="kit-date-picker__dialog">{children}</Dialog>
    </Popover>
  );
}

/** A filled date field with a calendar popover (React Aria `DatePicker`). Type the day, or pick it. */
export function DatePicker({
  label,
  description,
  error,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  unavailableReason,
  today,
  firstDayOfWeek,
  icon,
  calendarLabel = 'Show calendar',
  previousLabel = 'Previous month',
  nextLabel = 'Next month',
  defaultFocusedDay,
  isInvalid,
  requiredLabel = 'required',
  className,
  ...rest
}: DatePickerProps) {
  const [anchorRef, boundary, isMeasured] = useMeasuredThemeBoundary<HTMLSpanElement>(browserThemeContainer);
  const look: DayLook = { today: useToday(today, browserDayClock), unavailableReason };
  return (
    <AriaDatePicker<CalendarDate>
      {...rest}
      value={toDayValue(value)}
      defaultValue={toDayValue(defaultValue)}
      onChange={onChange && ((date) => onChange(date ? dayOf(date) : null))}
      placeholderValue={toDay(defaultFocusedDay ?? look.today)}
      minValue={toDayValue(minValue)}
      maxValue={toDayValue(maxValue)}
      isDateUnavailable={unavailable(unavailableReason)}
      isInvalid={isInvalid || Boolean(error) || undefined}
      className={cx('kit-date-picker', 'kit-field', className)}
    >
      <span ref={anchorRef} className="kit-date-picker__anchor" hidden />
      <PickerField label={label} isRequired={rest.isRequired} requiredLabel={requiredLabel} icon={icon} calendarLabel={calendarLabel}>
        <Segments />
      </PickerField>
      <FieldSupport classes={pickerClasses} description={description} error={error} />
      <PickerPopover boundary={boundary} isMeasured={isMeasured}>
        <AriaCalendar<CalendarDate> firstDayOfWeek={firstDayOfWeek} className="kit-calendar">
          <CalendarMonth look={look} previousLabel={previousLabel} nextLabel={nextLabel} />
        </AriaCalendar>
      </PickerPopover>
    </AriaDatePicker>
  );
}

const toRange = (range: DayRange | null | undefined) =>
  range === undefined ? undefined : range === null ? null : { start: toDay(range.start), end: toDay(range.end) };

/** A filled field with a start and an end day and a range calendar popover (React Aria `DateRangePicker`). */
export function DateRangePicker({
  label,
  description,
  error,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  unavailableReason,
  today,
  firstDayOfWeek,
  icon,
  calendarLabel = 'Show calendar',
  previousLabel = 'Previous month',
  nextLabel = 'Next month',
  defaultFocusedDay,
  onPartialChange,
  isInvalid,
  requiredLabel = 'required',
  className,
  ...rest
}: DateRangePickerProps) {
  const [anchorRef, boundary, isMeasured] = useMeasuredThemeBoundary<HTMLSpanElement>(browserThemeContainer);
  const look: DayLook = { today: useToday(today, browserDayClock), unavailableReason };
  return (
    <AriaDateRangePicker<CalendarDate>
      {...rest}
      value={toRange(value)}
      defaultValue={toRange(defaultValue)}
      onChange={onChange && ((range) => onChange(range ? { start: dayOf(range.start), end: dayOf(range.end) } : null))}
      placeholderValue={toDay(defaultFocusedDay ?? look.today)}
      minValue={toDayValue(minValue)}
      maxValue={toDayValue(maxValue)}
      isDateUnavailable={unavailable(unavailableReason)}
      isInvalid={isInvalid || Boolean(error) || undefined}
      className={cx('kit-date-picker', 'kit-date-range-picker', 'kit-field', className)}
    >
      <span ref={anchorRef} className="kit-date-picker__anchor" hidden />
      {onPartialChange && <PartialRange onPartialChange={onPartialChange} />}
      <PickerField label={label} isRequired={rest.isRequired} requiredLabel={requiredLabel} icon={icon} calendarLabel={calendarLabel}>
        <Segments slot="start" />
        <span className="kit-date-picker__separator" aria-hidden="true">
          –
        </span>
        <Segments slot="end" />
      </PickerField>
      <FieldSupport classes={pickerClasses} description={description} error={error} />
      <PickerPopover boundary={boundary} isMeasured={isMeasured}>
        <AriaRangeCalendar<CalendarDate> firstDayOfWeek={firstDayOfWeek} className="kit-calendar" data-range="true">
          <CalendarMonth look={look} previousLabel={previousLabel} nextLabel={nextLabel} />
        </AriaRangeCalendar>
      </PickerPopover>
    </AriaDateRangePicker>
  );
}
