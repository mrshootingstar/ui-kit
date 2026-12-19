import { useEffect, useId, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { Button as AriaButton, VisuallyHidden, isTextDropItem, useDrag, useDrop, useLocale } from 'react-aria-components';
import { parseDate, parseDateTime } from '@internationalized/date';
import { iconDragIndicator, iconViewBox } from '../../icons';
import type { FocusPort, ScrollWithinPort } from '../../ports';
import { isDayKey, type WeekStart } from './days';
import { DefaultEntry, type EventEntry } from './Entry';
import { dateTimeParts, movedPlace, nextMove, nowOffset, placeEntries, slotDateTime, slotIndex, slotKey, slotStarts, type GridPlace, type MoveState } from './hours';

/** The drag type an hour grid entry carries; only the hour grid's slots accept it. */
const entryDragType = 'application/x-kit-event-calendar-entry';
const noEntries: readonly EventEntry[] = [];

export type HourGridProps = {
  days: readonly string[];
  entries: readonly EventEntry[];
  today: string;
  selected?: string | null;
  startHour: number;
  endHour: number;
  slotMinutes: number;
  scrollToHour?: number;
  nowMinutes?: number;
  nowLabel?: (minutes: number) => string;
  allDayLabel?: string;
  onSlot?: (dateTime: string) => void;
  emptySlotLabel?: string;
  onMoveEntry?: (id: string, toDateTime: string) => void;
  canMove?: (entry: EventEntry) => boolean;
  moveLabel?: (entry: EventEntry) => string;
  moveHint?: string;
  onAnchorChange?: (day: string) => void;
  onSelect?: (day: string) => void;
  onOpenDay?: (day: string) => void;
  onOpenEntry?: (id: string) => void;
  renderEntry?: (entry: EventEntry) => ReactNode;
  maxMarks: number;
  summarize: (day: string, entries: readonly EventEntry[]) => string;
  emptyDayLabel: string;
  emptyDayLabelFor?: (day: string) => string;
  todayLabel: string;
  firstDayOfWeek: WeekStart;
  isLoading?: boolean;
  root: RefObject<HTMLDivElement | null>;
  focus: FocusPort;
  scroll: ScrollWithinPort;
};

const placeKey = (place: GridPlace) => `${place.day}/${place.row}`;

const dateText = (locale: string, options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
  return (day: string) => format.format(parseDate(day).toDate('UTC'));
};

const dateTimeText = (locale: string, options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
  return (dateTime: string) => format.format(parseDateTime(dateTime).toDate('UTC'));
};

const dragGlyph = (
  <svg className="kit-event-calendar__move-glyph" viewBox={iconViewBox} fill="currentColor" aria-hidden="true">
    <path d={iconDragIndicator} />
  </svg>
);

/** One timed or all-day entry: draggable when it can move, with its Move button for the keyboard. */
function HourEntry({
  entry,
  movable,
  isMoving,
  tabbable,
  maxMarks,
  onOpenEntry,
  renderEntry,
  moveLabel,
  onStartMove,
  moveButtonRef,
}: {
  entry: EventEntry;
  movable: boolean;
  isMoving: boolean;
  tabbable: boolean;
  maxMarks: number;
  onOpenEntry?: (id: string) => void;
  renderEntry?: (entry: EventEntry) => ReactNode;
  moveLabel?: (entry: EventEntry) => string;
  onStartMove: () => void;
  moveButtonRef: (node: HTMLButtonElement | null) => void;
}) {
  const { dragProps, isDragging } = useDrag({
    hasDragButton: true,
    isDisabled: !movable,
    getItems: () => [{ [entryDragType]: entry.id, 'text/plain': entry.title }],
    getAllowedDropOperations: () => ['move'],
  });
  return (
    <li {...dragProps} className="kit-event-calendar__entry" data-moving={isMoving || isDragging || undefined}>
      {renderEntry ? renderEntry(entry) : <DefaultEntry entry={entry} maxMarks={maxMarks} onOpen={onOpenEntry} tabIndex={tabbable ? 0 : -1} />}
      {movable && (
        <AriaButton ref={moveButtonRef} className="kit-event-calendar__move" aria-label={moveLabel?.(entry) ?? entry.title} excludeFromTabOrder={!tabbable} onPress={onStartMove}>
          {dragGlyph}
        </AriaButton>
      )}
    </li>
  );
}

/** One slot: a drop target for dragged entries, and a focusable press target when the grid takes slots. */
function HourSlot({
  dateTime,
  name,
  isToday,
  isHour,
  focusable,
  tabbable,
  isMoveTarget,
  acceptsDrops,
  describedBy,
  onPress,
  onFocus,
  onDropEntry,
  targetRef,
  children,
}: {
  dateTime: string;
  name: string;
  isToday: boolean;
  isHour: boolean;
  focusable: boolean;
  tabbable: boolean;
  isMoveTarget: boolean;
  acceptsDrops: boolean;
  describedBy?: string;
  onPress: () => void;
  onFocus: () => void;
  onDropEntry: (id: string, to: string) => void;
  targetRef: (node: HTMLButtonElement | null) => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { dropProps, isDropTarget } = useDrop({
    ref,
    isDisabled: !acceptsDrops,
    getDropOperation: (types) => (types.has(entryDragType) ? 'move' : 'cancel'),
    onDrop: async (event) => {
      const item = event.items.find((each) => isTextDropItem(each) && each.types.has(entryDragType));
      if (item && isTextDropItem(item)) onDropEntry(await item.getText(entryDragType), dateTime);
    },
  });
  return (
    <div
      {...dropProps}
      ref={ref}
      role="gridcell"
      className="kit-event-calendar__slot"
      data-today={isToday || undefined}
      data-hour={isHour || undefined}
      data-drop-target={isDropTarget || isMoveTarget || undefined}
    >
      {focusable && (
        <AriaButton
          ref={targetRef}
          className="kit-event-calendar__slot-target"
          aria-label={name}
          aria-describedby={describedBy}
          excludeFromTabOrder={!tabbable}
          onFocus={onFocus}
          onPress={onPress}
        />
      )}
      {children}
    </div>
  );
}

/**
 * The week or one day as an hour grid: a head per day, an all-day row for entries without a `start`, then one row per
 * slot. Arrow keys move between heads and slots; a slot press starts there; an entry's Move button, then the arrow
 * keys and Enter, moves it, or a pointer drags it.
 */
export function HourGrid({
  days,
  entries,
  today,
  selected,
  startHour,
  endHour,
  slotMinutes,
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
  onAnchorChange,
  onSelect,
  onOpenDay,
  onOpenEntry,
  renderEntry,
  maxMarks,
  summarize,
  emptyDayLabel,
  emptyDayLabelFor,
  todayLabel,
  firstDayOfWeek,
  isLoading,
  root,
  focus,
  scroll,
}: HourGridProps) {
  const { locale, direction } = useLocale();
  const hintId = useId();
  const starts = useMemo(() => slotStarts(startHour, endHour, slotMinutes), [startHour, endHour, slotMinutes]);
  const placement = useMemo(() => placeEntries(isLoading ? noEntries : entries, days, starts), [isLoading, entries, days, starts]);
  const perDay = useMemo(() => {
    const groups = new Map<string, EventEntry[]>();
    for (const entry of isLoading ? noEntries : entries) {
      const day = (entry.start === undefined ? null : dateTimeParts(entry.start))?.day ?? entry.day;
      const group = groups.get(day);
      if (group) group.push(entry);
      else groups.set(day, [entry]);
    }
    return groups;
  }, [isLoading, entries]);

  const longDate = useMemo(() => dateText(locale, { weekday: 'long', day: 'numeric', month: 'long' }), [locale]);
  const shortDay = useMemo(() => dateText(locale, { weekday: 'short' }), [locale]);
  const numeral = useMemo(() => dateText(locale, { day: 'numeric' }), [locale]);
  const slotName = useMemo(() => dateTimeText(locale, { weekday: 'long', hour: 'numeric', minute: '2-digit' }), [locale]);
  const timeName = useMemo(() => dateTimeText(locale, { hour: 'numeric', minute: '2-digit' }), [locale]);

  const [move, setMove] = useState<MoveState>({ kind: 'idle' });
  const moving = move.kind === 'moving';
  const movable = (entry: EventEntry) => !!onMoveEntry && entry.start !== undefined && (canMove?.(entry) ?? true);
  const slotsFocusable = !!(onSlot || onMoveEntry);
  const rows = slotsFocusable ? starts.length : 0;

  const fallbackDay = [selected, today].find((day): day is string => !!day && days.includes(day)) ?? days[0]!;
  const [place, setPlace] = useState<GridPlace | null>(null);
  const current: GridPlace = place && days.includes(place.day) && place.row < rows ? place : { day: fallbackDay, row: -1 };
  const controls = useRef(new Map<string, HTMLElement>());
  const moveButtons = useRef(new Map<string, HTMLElement>());
  const focusing = useRef<HTMLElement | 'place' | null>(null);
  const currentKey = placeKey(current);
  useEffect(() => {
    const target = focusing.current;
    if (!target) return;
    focusing.current = null;
    focus.moveTo(target === 'place' ? (controls.current.get(currentKey) ?? null) : target);
  });

  const head = useRef<HTMLDivElement | null>(null);
  const rowHeads = useRef(new Map<number, HTMLElement>());
  const scrolledFor = useRef(false);
  useEffect(() => {
    if (scrolledFor.current || scrollToHour === undefined || !root.current || !head.current) return;
    scrolledFor.current = true;
    const target = rowHeads.current.get(slotIndex(starts, scrollToHour * 60));
    if (target) scroll.alignBelow(root.current, target, head.current);
  }, [scrollToHour, starts, root, scroll]);

  const slotOf = (entry: EventEntry) => {
    const at = entry.start === undefined ? null : dateTimeParts(entry.start);
    if (!at || starts.length === 0) return null;
    const index = slotIndex(starts, at.minutes);
    return { day: at.day, index, dateTime: slotDateTime(at.day, starts[index]!) };
  };

  const startMove = (entry: EventEntry) => {
    const from = slotOf(entry);
    if (!from) return;
    setMove(nextMove(move, { type: 'start', id: entry.id, from: from.dateTime }).state);
    setPlace({ day: from.day, row: from.index });
    focusing.current = 'place';
  };

  const cancelMove = (returnFocus: boolean) => {
    if (move.kind !== 'moving') return;
    const button = moveButtons.current.get(move.id) ?? null;
    setMove(nextMove(move, { type: 'cancel' }).state);
    if (returnFocus) focusing.current = button;
  };

  const pressSlot = (dateTime: string) => {
    if (move.kind !== 'moving') {
      onSlot?.(dateTime);
      return;
    }
    const result = nextMove(move, { type: 'drop', to: dateTime });
    setMove(result.state);
    if (result.moved) onMoveEntry?.(result.moved.id, result.moved.to);
  };

  const dropEntry = (id: string, to: string) => {
    const entry = entries.find((each) => each.id === id);
    if (!entry || !movable(entry)) return;
    const from = slotOf(entry);
    if (from && from.dateTime !== to) onMoveEntry?.(id, to);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.target !== controls.current.get(currentKey)) return;
    if (moving && event.key === 'Escape') {
      event.preventDefault();
      cancelMove(true);
      return;
    }
    if (moving && event.key === 'Tab') {
      cancelMove(false);
      return;
    }
    if (!isDayKey(event.key)) return;
    const next = movedPlace(event.key, current, rows, moving ? 0 : -1, direction === 'rtl', locale, firstDayOfWeek);
    if (!next) return;
    event.preventDefault();
    const inSpan = days.includes(next.day);
    if (!inSpan && (moving || !onAnchorChange)) return;
    focusing.current = 'place';
    setPlace(next);
    if (!inSpan) onAnchorChange?.(next.day);
  };

  const onBlur = (event: FocusEvent) => {
    if (moving && root.current && focus.leaves(root.current, event.relatedTarget)) cancelMove(false);
  };

  const control = (place: GridPlace) => (node: HTMLElement | null) => {
    if (node) controls.current.set(placeKey(place), node);
    else controls.current.delete(placeKey(place));
  };
  const moveButton = (id: string) => (node: HTMLElement | null) => {
    if (node) moveButtons.current.set(id, node);
    else moveButtons.current.delete(id);
  };

  const entryList = (list: readonly EventEntry[], day: string) => (
    <ul className="kit-event-calendar__slot-entries">
      {list.map((entry) => (
        <HourEntry
          key={entry.id}
          entry={entry}
          movable={movable(entry)}
          isMoving={move.kind === 'moving' && move.id === entry.id}
          tabbable={day === current.day}
          maxMarks={maxMarks}
          onOpenEntry={onOpenEntry}
          renderEntry={renderEntry}
          moveLabel={moveLabel}
          onStartMove={() => startMove(entry)}
          moveButtonRef={moveButton(entry.id)}
        />
      ))}
    </ul>
  );

  const now = isLoading || nowMinutes === undefined || !days.includes(today) ? null : nowOffset(starts, slotMinutes, nowMinutes);
  const hasAllDay = placement.allDay.size > 0;

  return (
    <>
      <div role="row" className="kit-event-calendar__hour-row" onKeyDown={onKeyDown} onBlur={onBlur}>
        <div ref={head} role="gridcell" className="kit-event-calendar__corner">
          {moveHint && (
            <VisuallyHidden elementType="span" id={hintId}>
              {moveHint}
            </VisuallyHidden>
          )}
        </div>
        {days.map((day) => {
          const list = perDay.get(day) ?? noEntries;
          const isToday = day === today;
          const summary = list.length > 0 ? summarize(day, list) : (emptyDayLabelFor?.(day) ?? emptyDayLabel);
          const at = { day, row: -1 };
          return (
            <div key={day} role="columnheader" className="kit-event-calendar__column-head" data-today={isToday || undefined} data-selected={day === selected || undefined}>
              <AriaButton
                ref={control(at)}
                className="kit-event-calendar__head"
                aria-current={isToday ? 'date' : undefined}
                excludeFromTabOrder={placeKey(at) !== currentKey}
                onFocus={() => setPlace(at)}
                onPress={() => (onOpenDay ?? onSelect)?.(day)}
              >
                <VisuallyHidden elementType="span">{`${longDate(day)}${isToday ? `, ${todayLabel}` : ''}${summary ? `, ${summary}` : ''}`}</VisuallyHidden>
                <span className="kit-event-calendar__weekday" aria-hidden="true">
                  {shortDay(day)}
                </span>
                <span className="kit-event-calendar__numeral" aria-hidden="true">
                  {numeral(day)}
                </span>
                {isToday && (
                  <span className="kit-event-calendar__today" aria-hidden="true">
                    {todayLabel}
                  </span>
                )}
              </AriaButton>
            </div>
          );
        })}
      </div>
      {hasAllDay && (
        <div role="row" className="kit-event-calendar__hour-row" data-all-day="">
          <div role="rowheader" className="kit-event-calendar__time">
            {allDayLabel}
          </div>
          {days.map((day) => {
            const list = placement.allDay.get(day);
            return (
              <div key={day} role="gridcell" className="kit-event-calendar__all-day" data-today={day === today || undefined}>
                {list && entryList(list, day)}
              </div>
            );
          })}
        </div>
      )}
      {starts.map((minutes, index) => {
        const isHour = minutes % 60 === 0;
        const label = slotDateTime(days[0]!, minutes);
        return (
          <div key={minutes} role="row" className="kit-event-calendar__hour-row" onKeyDown={onKeyDown} onBlur={onBlur}>
            <div
              ref={(node: HTMLDivElement | null) => {
                if (node) rowHeads.current.set(index, node);
                else rowHeads.current.delete(index);
              }}
              role="rowheader"
              className="kit-event-calendar__time"
              data-hour={isHour || undefined}
            >
              {isHour ? timeName(label) : <VisuallyHidden elementType="span">{timeName(label)}</VisuallyHidden>}
            </div>
            {days.map((day) => {
              const dateTime = slotDateTime(day, minutes);
              const list = placement.slots.get(slotKey(day, index)) ?? noEntries;
              const at = { day, row: index };
              const isCurrent = placeKey(at) === currentKey;
              const showsNow = now !== null && day === today && now.index === index;
              return (
                <HourSlot
                  key={day}
                  dateTime={dateTime}
                  name={`${slotName(dateTime)}${list.length === 0 && emptySlotLabel ? `, ${emptySlotLabel}` : ''}`}
                  isToday={day === today}
                  isHour={isHour}
                  focusable={slotsFocusable}
                  tabbable={isCurrent}
                  isMoveTarget={moving && isCurrent}
                  acceptsDrops={!!onMoveEntry}
                  describedBy={moving && moveHint ? hintId : undefined}
                  onPress={() => pressSlot(dateTime)}
                  onFocus={() => setPlace(at)}
                  onDropEntry={dropEntry}
                  targetRef={control(at)}
                >
                  {list.length > 0 && entryList(list, day)}
                  {showsNow && (
                    <span className="kit-event-calendar__now" style={{ insetBlockStart: `${now.fraction * 100}%` }}>
                      {nowLabel && <VisuallyHidden elementType="span">{nowLabel(nowMinutes!)}</VisuallyHidden>}
                    </span>
                  )}
                </HourSlot>
              );
            })}
          </div>
        );
      })}
    </>
  );
}
