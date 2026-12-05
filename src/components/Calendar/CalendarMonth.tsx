import { CalendarDate, DateFormatter } from '@internationalized/date';
import { useContext, useMemo, type ReactNode } from 'react';
import {
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarStateContext,
  Heading,
  RangeCalendarStateContext,
  useLocale,
} from 'react-aria-components';
import { IconButton } from '../IconButton';
import { Mark } from '../../internal';
import { bandAt, dayOf, noteFor, type Band } from './iso';

/** What the caller adds to each day of a month. */
export type DayLook = {
  /** The ISO day drawn with the today marker. */
  today: string;
  unavailableReason?: (day: string) => string | null | undefined;
  describeDay?: (day: string) => string | null | undefined;
  bands?: readonly Band[];
  /** Caller content inside the cell (MonthGrid). */
  renderDay?: (day: string) => ReactNode;
  /** Supplementary content shown while a pointer hovers the cell (MonthGrid). */
  preview?: (day: string) => ReactNode;
  onHoverDay?: () => void;
};

/** `none` drops the heading and paging buttons, for a page that names and pages the month itself. */
type Props = { look: DayLook; previousLabel: string; nextLabel: string; header?: 'default' | 'none' };

/** Each short weekday name of the locale with its narrow name, for the weekday row in a tight calendar. */
function useNarrowWeekdays(): ReadonlyMap<string, string> {
  const { locale } = useLocale();
  return useMemo(() => {
    const short = new DateFormatter(locale, { weekday: 'short', timeZone: 'UTC' });
    const narrow = new DateFormatter(locale, { weekday: 'narrow', timeZone: 'UTC' });
    const days = Array.from({ length: 7 }, (_, index) => new CalendarDate(2026, 1, 4 + index).toDate('UTC'));
    return new Map(days.map((day) => [short.format(day), narrow.format(day)]));
  }, [locale]);
}

/**
 * The one month view of the calendar family: a heading with month paging, the weekday row, the day
 * cells and a polite note line for the focused day. It renders inside a React Aria Calendar or
 * RangeCalendar, whose state it reads.
 */
export function CalendarMonth({ look, previousLabel, nextLabel, header = 'default' }: Props) {
  const single = useContext(CalendarStateContext);
  const range = useContext(RangeCalendarStateContext);
  const state = single ?? range;
  /** The first day of a range that is still waiting for its end. */
  const anchor = range?.anchorDate ?? null;
  const narrow = useNarrowWeekdays();
  const note = state?.isFocused ? noteFor(dayOf(state.focusedDate), look.unavailableReason, look.describeDay) : '';

  return (
    <>
      {header === 'default' && (
        <div className="kit-calendar__header">
          <Heading className="kit-calendar__heading" />
          <div className="kit-calendar__paging">
            <IconButton slot="previous" label={previousLabel} className="kit-calendar__previous" icon={<Mark kind="chevron" className="kit-calendar__previous-mark" />} />
            <IconButton slot="next" label={nextLabel} className="kit-calendar__next" icon={<Mark kind="chevron" className="kit-calendar__next-mark" />} />
          </div>
        </div>
      )}
      <CalendarGrid className="kit-calendar__grid" weekdayStyle="short">
        <CalendarGridHeader className="kit-calendar__weekdays">
          {(weekday) => (
            <CalendarHeaderCell className="kit-calendar__weekday">
              <span className="kit-calendar__weekday-short">{weekday}</span>
              <span className="kit-calendar__weekday-narrow">{narrow.get(weekday) ?? weekday}</span>
            </CalendarHeaderCell>
          )}
        </CalendarGridHeader>
        <CalendarGridBody className="kit-calendar__body">
          {(date) => {
            const day = dayOf(date);
            const band = bandAt(day, look.bands);
            const preview = look.preview?.(day);
            return (
              <CalendarCell
                date={date}
                className="kit-calendar__cell"
                data-band={band?.strength}
                data-band-start={band?.start ? 'true' : undefined}
                data-band-end={band?.end ? 'true' : undefined}
                data-anchor={anchor !== null && date.compare(anchor) === 0 ? 'true' : undefined}
                data-out-of-range={state?.isInvalid(date) ? 'true' : undefined}
                onHoverStart={look.onHoverDay}
              >
                {({ formattedDate }) => (
                  <>
                    <span className="kit-calendar__date" data-today={day === look.today ? 'true' : undefined}>
                      {formattedDate}
                    </span>
                    {look.renderDay && <span className="kit-month-grid__items" aria-hidden="true">{look.renderDay(day)}</span>}
                    {preview != null && preview !== false && (
                      <span className="kit-month-grid__preview" aria-hidden="true">
                        {preview}
                      </span>
                    )}
                  </>
                )}
              </CalendarCell>
            );
          }}
        </CalendarGridBody>
      </CalendarGrid>
      <p className="kit-calendar__note" aria-live="polite">
        {note}
      </p>
    </>
  );
}
