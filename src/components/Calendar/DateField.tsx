import { useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { DateField as AriaDateField, TimeField as AriaTimeField } from 'react-aria-components';
import type { CalendarDate, Time } from '@internationalized/date';
import { cx, FieldLabel, FieldSupport, type FieldClasses, type FieldNaming, focusFromContainer } from '../../internal';
import { browserFocus } from '../../adapters';
import { Segments } from './Segments';
import { dayOf, stepMinute, timeOf, toDayValue, toTimeValue } from './iso';
import { LocaleScope } from './LocaleScope';

const dateFieldClasses: FieldClasses = {
  label: 'kit-date-field__label',
  required: 'kit-date-field__required',
  description: 'kit-date-field__description',
  error: 'kit-date-field__error',
};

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

/** The filled container: label above the segments, and a press anywhere on it focuses the first segment. */
function FieldContainer({ label, isRequired, requiredLabel, children, firstSegment }: {
  label: ReactNode;
  isRequired?: boolean;
  requiredLabel: string;
  children: ReactNode;
  firstSegment: { current: HTMLDivElement | null };
}) {
  return (
    <div className={cx('kit-date-field__container', 'kit-field__container')} onMouseDown={(event) => focusFromContainer(event, firstSegment.current, browserFocus)}>
      {label !== undefined && (
        <FieldLabel classes={dateFieldClasses} isRequired={isRequired} requiredLabel={requiredLabel}>
          {label}
        </FieldLabel>
      )}
      {children}
    </div>
  );
}

/** A filled field that enters one day, part by part with the keyboard (React Aria `DateField`). */
export function DateField({
  label,
  description,
  error,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  isInvalid,
  requiredLabel = 'required',
  className,
  ...rest
}: DateFieldProps) {
  const firstSegment = useRef<HTMLDivElement>(null);
  return (
    <LocaleScope locale={rest.locale}>
      <AriaDateField<CalendarDate>
        {...rest}
        value={toDayValue(value)}
        defaultValue={toDayValue(defaultValue)}
        onChange={onChange && ((date) => onChange(date ? dayOf(date) : null))}
        minValue={toDayValue(minValue)}
        maxValue={toDayValue(maxValue)}
        isInvalid={isInvalid || Boolean(error) || undefined}
        className={cx('kit-date-field', 'kit-field', className)}
      >
        <FieldContainer label={label} isRequired={rest.isRequired} requiredLabel={requiredLabel} firstSegment={firstSegment}>
          <Segments firstRef={firstSegment} />
        </FieldContainer>
        <FieldSupport classes={dateFieldClasses} description={description} error={error} />
      </AriaDateField>
    </LocaleScope>
  );
}

const keySteps: Record<string, 1 | -1> = { ArrowUp: 1, ArrowDown: -1 };

/** A filled field that enters a time of day, part by part with the keyboard (React Aria `TimeField`). */
export function TimeField({
  label,
  description,
  error,
  value,
  defaultValue = null,
  onChange,
  hourCycle,
  minuteStep,
  isInvalid,
  requiredLabel = 'required',
  className,
  ...rest
}: TimeFieldProps) {
  const firstSegment = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue);
  const current = value === undefined ? own : value;
  const change = (time: string | null) => {
    setOwn(time);
    onChange?.(time);
  };

  const stepKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    const direction = keySteps[event.key];
    const target = event.target as HTMLDivElement;
    if (!minuteStep || !direction || !current || target.dataset.type !== 'minute' || rest.isReadOnly) return;
    event.preventDefault();
    event.stopPropagation();
    const time = toTimeValue(current)!;
    change(timeOf(time.set({ minute: stepMinute(time.minute, minuteStep, direction) })));
  };

  return (
    <LocaleScope locale={rest.locale}>
      <AriaTimeField<Time>
        {...rest}
        value={toTimeValue(current)}
        onChange={(time) => change(time ? timeOf(time) : null)}
        hourCycle={hourCycle}
        isInvalid={isInvalid || Boolean(error) || undefined}
        className={cx('kit-date-field', 'kit-time-field', 'kit-field', className)}
      >
        <FieldContainer label={label} isRequired={rest.isRequired} requiredLabel={requiredLabel} firstSegment={firstSegment}>
          <div className="kit-time-field__segments" onKeyDownCapture={stepKeys}>
            <Segments firstRef={firstSegment} />
          </div>
        </FieldContainer>
        <FieldSupport classes={dateFieldClasses} description={description} error={error} />
      </AriaTimeField>
    </LocaleScope>
  );
}
