import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { Button as AriaButton, VisuallyHidden, useLocale } from 'react-aria-components';
import { parseDate } from '@internationalized/date';
import { browserFocus, browserInlineSize, browserScrollWithin } from '../../adapters';
import { iconCheck, iconViewBox } from '../../icons';
import { assignRef, cx } from '../../internal';
import { byDay, inMonth, isDayKey, mostUrgent, movedDay, movedRow, shownDays, type CalendarView, type WeekStart } from './days';
import { DefaultEntry, StatusGlyph, type EventEntry } from './Entry';
import { HourGrid } from './HourGrid';

/** A day's meter squares: `filled`, then `partial` ones in a lighter fill. */
export type EventMeterCount = { filled: number; partial?: number };

export type EventCalendarProps = {
  view: CalendarView;
  /** Any ISO day in the week or month shown. */
  anchor: string;
  /** Called with a day outside the shown span when the keyboard moves there (Page Up, Page Down, or past an edge). */
  onAnchorChange?: (day: string) => void;
  entries: readonly EventEntry[];
  /** The ISO day drawn as today. */
  today: string;
  selected?: string | null;
  /** A strip or month cell pressed, or Enter or Space on one. */
  onSelect?: (day: string) => void;
  /** A week column's head pressed, or a day's "View all" or "+K more". */
  onOpenDay?: (day: string) => void;
  /** Called when an entry opens. With an `href` too, a plain click calls it instead of loading the page; new-tab clicks stay native. */
  onOpenEntry?: (id: string) => void;
  firstDayOfWeek?: WeekStart;
  /** `auto` shows the strip when a column would be under 7.5rem: on a phone, or at large text sizes. */
  weekLayout?: 'auto' | 'columns' | 'strip';
  /**
   * `both` lets Up and Down also move to the previous and next day in the week, for a page that stacks the week's
   * days as rows; `horizontal` by default. The month and the hour grid keep their own Up and Down.
   */
  weekKeyAxis?: 'horizontal' | 'both';
  /** The most entries a day lists (6 in the week, 3 in the month); a day over it lists one fewer and its overflow button. */
  maxPerDay?: number;
  /** The slots for an entry's marks, 4 by default; past it the last slot becomes "+N", so 4 shows three marks and "+7" for ten. */
  maxMarks?: number;
  /** A week column's overflow button, such as "View all 12 entries". */
  viewAll: (total: number) => string;
  /** A month cell's overflow button, such as "+10 more". */
  more: (hidden: number) => string;
  /** A day's count line, shown and read as part of the day's name, such as "12 entries · 1 draft". */
  summarize: (day: string, entries: readonly EventEntry[]) => string;
  /** The week's word for a day with nothing, such as "Nothing planned". */
  emptyDayLabel: string;
  /**
   * The word for one empty day, in place of `emptyDayLabel`, so a day the app hasn't read whole can say
   * something else, or nothing (an empty string).
   */
  emptyDayLabelFor?: (day: string) => string;
  /** The visible word on today, such as "Today". */
  todayLabel: string;
  /** One square per entry on one fixed scale, `max` filled meaning max or more; `{ max: 10 }` by default, or `false`. */
  meter?: { max: number } | false;
  /**
   * A week day's meter squares in place of one per entry: `filled`, then `partial` in a lighter fill, such as drafts.
   * It is asked for every week day, and a day with neither draws no meter. The meter is decorative, so say both in
   * `summarize`.
   */
  meterCount?: (day: string, entries: readonly EventEntry[]) => EventMeterCount;
  /** Draws an entry in place of the default one. */
  renderEntry?: (entry: EventEntry) => ReactNode;
  isLoading?: boolean;
  /** Shown in place of the grid, with its own retry. */
  error?: ReactNode;
  /** The grid's accessible name. */
  label: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
  /**
   * `hours` draws the week (`view="week"`) as an hour grid: a head per day, an all-day row for entries without a
   * `start`, then a row per slot, each entry in the slot that holds its `start`. Where the week falls back to the
   * strip (`weekLayout`), the strip shows instead; `hourSpan="day"` never falls back. `days` by default.
   */
  grid?: 'days' | 'hours';
  /** The hour grid's span: the whole week, or the one day `anchor` names. `week` by default. */
  hourSpan?: 'week' | 'day';
  /** The hour grid's first hour, 0 by default. Entries before it sit in its first slot. */
  startHour?: number;
  /** The hour grid's end, the hour after its last slot, 24 by default. Entries after it sit in its last slot. */
  endHour?: number;
  /** The hour grid's slot length in minutes, 30 by default. */
  slotMinutes?: number;
  /** The hour the hour grid scrolls to the top of its own scroller on mount; the page never scrolls. */
  scrollToHour?: number;
  /** Minutes after midnight now; the hour grid draws a line at that time on today. */
  nowMinutes?: number;
  /** The now line's words for a screen reader, such as "Now 2:40 PM". */
  nowLabel?: (minutes: number) => string;
  /** The hour grid's all-day row head, such as "All day"; the row shows only while an entry has no `start`. */
  allDayLabel?: string;
  /**
   * An empty hour grid slot pressed (a click, Enter or Space), with its local ISO date-time, such as
   * `2026-12-08T09:30:00`. Each slot is then a target named by its weekday and time, such as "Tuesday 9:30 AM".
   */
  onSlot?: (dateTime: string) => void;
  /** Said after an empty slot's name, such as "empty" in "Tuesday 9:30 AM, empty". */
  emptySlotLabel?: string;
  /**
   * An hour grid entry dragged, or moved by the keyboard, to another slot: its `id` and the slot's local ISO
   * date-time. Each entry with a `start` that `canMove` allows gets a Move button: press it, choose a slot with the
   * arrow keys, Enter or Space to drop it there, Escape to cancel.
   */
  onMoveEntry?: (id: string, toDateTime: string) => void;
  /** Whether an entry may move, such as not once it is published; every timed entry by default. */
  canMove?: (entry: EventEntry) => boolean;
  /** The Move button's name, such as "Move Rye is back"; the entry's title by default. */
  moveLabel?: (entry: EventEntry) => string;
  /** Read with each slot while moving, such as "Arrow keys choose a time, Enter moves it here, Escape cancels". */
  moveHint?: string;
};

const stripBelowRem = 7.5 * 7;
const noEntries: readonly EventEntry[] = [];

const dateText = (locale: string, options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
  return (day: string) => format.format(parseDate(day).toDate('UTC'));
};

function Meter({ filled: count, partial = 0, max }: EventMeterCount & { max: number }) {
  if (count + partial <= 0) return null;
  return (
    <span className="kit-event-calendar__meter" aria-hidden="true">
      {Array.from({ length: max }, (_, index) => (
        <span key={index} className="kit-event-calendar__meter-step" data-filled={index < count || undefined} data-partial={(index >= count && index < count + partial) || undefined} />
      ))}
    </span>
  );
}

const check = (
  <svg className="kit-event-calendar__check" viewBox={iconViewBox} fill="currentColor" aria-hidden="true">
    <path d={iconCheck} />
  </svg>
);

/**
 * A calendar the app feeds with dated entries: a week of seven columns, the same week as a compact strip, or a
 * month grid. Each day shows how full it is, today, the selected day and an overflow that opens the day. Arrow keys
 * move the day, Home and End go to the week's ends, Page Up and Page Down page; Tab enters the focused day's entries.
 */
export function EventCalendar({
  view,
  anchor,
  onAnchorChange,
  entries,
  today,
  selected,
  onSelect,
  onOpenDay,
  onOpenEntry,
  firstDayOfWeek = 'mon',
  weekLayout = 'auto',
  weekKeyAxis = 'horizontal',
  maxPerDay,
  maxMarks = 4,
  viewAll,
  more,
  summarize,
  emptyDayLabel,
  emptyDayLabelFor,
  todayLabel,
  meter = { max: 10 },
  meterCount,
  renderEntry,
  isLoading,
  error,
  label,
  className,
  ref,
  grid = 'days',
  hourSpan = 'week',
  startHour = 0,
  endHour = 24,
  slotMinutes = 30,
  scrollToHour,
  nowMinutes,
  nowLabel,
  allDayLabel,
  onSlot,
  emptySlotLabel,
  onMoveEntry,
  canMove,
  moveLabel,
  moveHint,
}: EventCalendarProps) {
  const { locale, direction } = useLocale();
  const days = useMemo(() => shownDays(view, anchor, locale, firstDayOfWeek), [view, anchor, locale, firstDayOfWeek]);
  const groups = useMemo(() => byDay(entries), [entries]);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [rem, setRem] = useState<number | null>(null);
  useEffect(() => (rootRef.current ? browserInlineSize.watchRem(rootRef.current, setRem) : undefined), []);
  const layout = view === 'month' ? 'month' : weekLayout !== 'auto' ? weekLayout : rem !== null && rem < stripBelowRem ? 'strip' : 'columns';

  const hours = view === 'week' && grid === 'hours' && (hourSpan === 'day' || layout === 'columns');
  const shownLayout = hours ? 'hours' : layout;
  const hourDays = useMemo(() => (hourSpan === 'day' ? [anchor] : days), [hourSpan, anchor, days]);

  const firstShown = view === 'month' ? days.find((day) => inMonth(day, anchor))! : days[0]!;
  const [focusDay, setFocusDay] = useState<string | null>(null);
  const focused = [focusDay, selected, today].find((day): day is string => !!day && days.includes(day) && (view === 'week' || inMonth(day, anchor))) ?? firstShown;
  const controls = useRef(new Map<string, HTMLElement>());
  const moving = useRef(false);
  useEffect(() => {
    if (!moving.current) return;
    moving.current = false;
    browserFocus.moveTo(controls.current.get(focused) ?? null);
  }, [focused]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (!isDayKey(event.key) || event.target !== controls.current.get(focused)) return;
    const row = view === 'week' && weekKeyAxis === 'both' ? movedRow(event.key, focused) : null;
    const next = row ?? movedDay(event.key, focused, view, direction === 'rtl', locale, firstDayOfWeek);
    if (!next) return;
    event.preventDefault();
    const inSpan = days.includes(next) && (view === 'week' || inMonth(next, anchor));
    if (!inSpan && !onAnchorChange) return;
    moving.current = true;
    setFocusDay(next);
    if (!inSpan) onAnchorChange?.(next);
  };

  const longDate = useMemo(() => dateText(locale, { weekday: 'long', day: 'numeric', month: 'long' }), [locale]);
  const shortDay = useMemo(() => dateText(locale, { weekday: layout === 'strip' ? 'narrow' : 'short' }), [locale, layout]);
  const numeral = useMemo(() => dateText(locale, { day: 'numeric' }), [locale]);
  const cap = maxPerDay ?? (view === 'week' ? 6 : 3);

  if (error) return <div className={cx('kit-event-calendar', 'kit-event-calendar__error', className)}>{error}</div>;

  const cell = (day: string) => {
    const list = groups.get(day) ?? noEntries;
    const isToday = day === today;
    const isSelected = day === selected;
    const isFocused = day === focused;
    const outside = view === 'month' && !inMonth(day, anchor);
    const summary = list.length > 0 ? summarize(day, list) : layout === 'month' ? '' : (emptyDayLabelFor?.(day) ?? emptyDayLabel);
    const opens = layout === 'columns';
    const statuses = list.map((entry) => entry.status);
    const urgent = mostUrgent(statuses);
    const overflow = list.length > cap;
    const listed = overflow ? list.slice(0, Math.max(0, cap - 1)) : list;
    const tabIndex = isFocused ? 0 : -1;
    const showsEntries = layout !== 'strip';
    return (
      <div
        key={day}
        role="gridcell"
        aria-selected={onSelect ? isSelected : undefined}
        className="kit-event-calendar__day"
        data-today={isToday || undefined}
        data-selected={isSelected || undefined}
        data-outside={outside || undefined}
        data-empty={list.length === 0 || undefined}
        data-attention={statuses.includes('attention') || undefined}
      >
        <AriaButton
          ref={(node: HTMLButtonElement | null) => {
            if (node) controls.current.set(day, node);
            else controls.current.delete(day);
          }}
          className="kit-event-calendar__head"
          aria-current={isToday ? 'date' : undefined}
          excludeFromTabOrder={!isFocused}
          onFocus={() => setFocusDay(day)}
          onPress={() => (opens ? (onOpenDay ?? onSelect)?.(day) : onSelect?.(day))}
        >
          <VisuallyHidden elementType="span">{`${longDate(day)}${isToday ? `, ${todayLabel}` : ''}${summary ? `, ${summary}` : ''}`}</VisuallyHidden>
          <span className="kit-event-calendar__weekday" aria-hidden="true">
            {layout === 'month' ? '' : shortDay(day)}
          </span>
          <span className="kit-event-calendar__numeral" aria-hidden="true">
            {numeral(day)}
          </span>
          {isToday && (
            <span className="kit-event-calendar__today" aria-hidden="true">
              {todayLabel}
            </span>
          )}
          {isSelected && check}
          {summary && (
            <span className="kit-event-calendar__summary" aria-hidden="true">
              {summary}
            </span>
          )}
          {list.length > 0 && (
            <span className="kit-event-calendar__count" aria-hidden="true">
              {new Intl.NumberFormat(locale).format(list.length)}
            </span>
          )}
          {layout === 'month' && urgent && (
            <span className="kit-event-calendar__glyphs" aria-hidden="true">
              <StatusGlyph status={urgent} className="kit-event-calendar__glyph" />
              {urgent !== 'draft' && statuses.includes('draft') && <StatusGlyph status="draft" className="kit-event-calendar__glyph" />}
            </span>
          )}
          {meter && layout !== 'month' && <Meter {...(meterCount?.(day, list) ?? { filled: list.length })} max={meter.max} />}
        </AriaButton>
        {showsEntries && isLoading && (
          <div className="kit-event-calendar__entries" aria-hidden="true">
            <span className="kit-event-calendar__skeleton" />
            <span className="kit-event-calendar__skeleton" />
          </div>
        )}
        {showsEntries && !isLoading && list.length > 0 && (
          <ul className="kit-event-calendar__entries">
            {listed.map((entry) => (
              <li key={entry.id} className="kit-event-calendar__entry">
                {renderEntry ? renderEntry(entry) : <DefaultEntry entry={entry} maxMarks={maxMarks} onOpen={onOpenEntry} tabIndex={tabIndex} />}
              </li>
            ))}
            {overflow && (
              <li className="kit-event-calendar__entry">
                <AriaButton className="kit-event-calendar__overflow" excludeFromTabOrder={!isFocused} onPress={() => onOpenDay?.(day)}>
                  {view === 'week' ? viewAll(list.length) : more(list.length - listed.length)}
                </AriaButton>
              </li>
            )}
          </ul>
        )}
      </div>
    );
  };

  const rows: string[][] = [];
  for (let index = 0; index < days.length; index += 7) rows.push(days.slice(index, index + 7));
  const weekdayHeads = layout === 'month' ? rows[0]! : [];
  const weekdayName = dateText(locale, { weekday: 'long' });
  const narrowDay = dateText(locale, { weekday: 'narrow' });

  return (
    <div
      ref={(node: HTMLDivElement | null) => {
        rootRef.current = node;
        assignRef(ref, node);
      }}
      role="grid"
      aria-label={label}
      aria-busy={isLoading || undefined}
      className={cx('kit-event-calendar', className)}
      data-layout={shownLayout}
      style={hours ? ({ '--_kit-event-calendar-columns': hourDays.length } as CSSProperties) : undefined}
      onKeyDown={hours ? undefined : onKeyDown}
    >
      {hours && (
        <HourGrid
          days={hourDays}
          entries={entries}
          today={today}
          selected={selected}
          startHour={startHour}
          endHour={endHour}
          slotMinutes={slotMinutes}
          scrollToHour={scrollToHour}
          nowMinutes={nowMinutes}
          nowLabel={nowLabel}
          allDayLabel={allDayLabel}
          onSlot={onSlot}
          emptySlotLabel={emptySlotLabel}
          onMoveEntry={onMoveEntry}
          canMove={canMove}
          moveLabel={moveLabel}
          moveHint={moveHint}
          onAnchorChange={onAnchorChange}
          onSelect={onSelect}
          onOpenDay={onOpenDay}
          onOpenEntry={onOpenEntry}
          renderEntry={renderEntry}
          maxMarks={maxMarks}
          summarize={summarize}
          emptyDayLabel={emptyDayLabel}
          emptyDayLabelFor={emptyDayLabelFor}
          todayLabel={todayLabel}
          firstDayOfWeek={firstDayOfWeek}
          isLoading={isLoading}
          root={rootRef}
          focus={browserFocus}
          scroll={browserScrollWithin}
        />
      )}
      {layout === 'month' && (
        <div role="row" className="kit-event-calendar__weekdays">
          {weekdayHeads.map((day) => (
            <div key={day} role="columnheader" className="kit-event-calendar__weekday-head" aria-label={weekdayName(day)}>
              <span className="kit-event-calendar__weekday-short">{shortDay(day)}</span>
              <span className="kit-event-calendar__weekday-narrow">{narrowDay(day)}</span>
            </div>
          ))}
        </div>
      )}
      {!hours && rows.map((row) => (
        <div key={row[0]} role="row" className="kit-event-calendar__row">
          {row.map(cell)}
        </div>
      ))}
    </div>
  );
}
