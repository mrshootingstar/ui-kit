import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { VisuallyHidden, useLocale } from 'react-aria-components';
import { parseDate } from '@internationalized/date';
import { browserFloatingCover, browserFocus, browserListScroll, browserScrollStart } from '../../adapters';
import { iconPath, iconViewBox } from '../../icons';
import { cx } from '../../internal';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { byDay } from './days';
import { DefaultEntry, type EventEntry } from './Entry';

type End = 'earlier' | 'later';

/** When the agenda scrolls its initial day to the top: see `AgendaProps.initialScroll`. */
export type AgendaInitialScroll = 'auto' | 'day' | 'none';

export type AgendaProps = {
  /** Any loaded range, in any order; grouped by day and sorted. */
  entries: readonly EventEntry[];
  /** The ISO day drawn as today. */
  today: string;
  /** Minutes after midnight now; draws the now line in today's group. */
  nowMinutes?: number;
  /** The now line's words, such as "Now 2:40 PM". */
  nowLabel?: (minutes: number) => string;
  /** The day scrolled to the top on mount; today, or the next day with entries, by default. */
  initialDay?: string;
  /**
   * Whether the first entries scroll `initialDay` to the top. `auto` (the default): only while the agenda's scroller is
   * still at its start, so a position a router restored on Back, or one the reader scrolled to while the entries
   * loaded, is kept. `day`: always. `none`: never, for a page that places the scroll itself.
   */
  initialScroll?: AgendaInitialScroll;
  /** Called when a row opens. With an `href` too, a plain click calls it instead of loading the page; new-tab clicks stay native. */
  onOpenEntry?: (id: string) => void;
  /** One action at a row's end, outside the row's link, such as an outlined Button. */
  entryAction?: (entry: EventEntry) => ReactNode;
  hasEarlier?: boolean;
  hasLater?: boolean;
  /** Called by the earlier end's button, and when that end scrolls into view unless `autoLoad.earlier` is false. */
  onLoadEarlier?: () => void;
  onLoadLater?: () => void;
  /** Set an end to false to load it only from its button, such as after a budget of pages; both load on sight by default. */
  autoLoad?: { earlier?: boolean; later?: boolean };
  isLoadingEarlier?: boolean;
  isLoadingLater?: boolean;
  /** Shown in place at that end, with its own retry. */
  earlierError?: ReactNode;
  laterError?: ReactNode;
  /** `collapse` shows a run of loaded days with nothing as one quiet line (`emptyRunLabel`); `hide`, the default, leaves it out. */
  emptyRuns?: 'hide' | 'collapse';
  /** A collapsed run's line, such as "Nothing planned 24 – 27 December". */
  emptyRunLabel?: (from: string, to: string) => string;
  /** With `collapse`, only days this returns true for count as read and empty; others are left out. Every day counts by default. */
  coveredDays?: (day: string) => boolean;
  /** A day's count line in its header, such as "12 entries · 1 draft". */
  summarize: (day: string, entries: readonly EventEntry[]) => string;
  /** A day's date in its header, said once, such as "Thursday 10 December". */
  dayLabel: (day: string) => string;
  /** The visible word in today's header. */
  todayLabel: string;
  /** Draws an entry in place of the default one. */
  renderEntry?: (entry: EventEntry) => ReactNode;
  /** Shown when there are no entries at all, or none left after the app's filters. */
  empty?: ReactNode;
  earlierLabel: string;
  laterLabel: string;
  jumpToTodayLabel: string;
  /** Shown at an end with nothing more, such as "Nothing earlier". */
  endEarlierLabel?: string;
  endLaterLabel?: string;
  /** Announced politely after a load, such as "Loaded 7 earlier days". */
  loadedLabel?: (days: number, end: End) => string;
  /** The slots for a row's marks, 4 by default; past it the last slot becomes "+N". */
  maxMarks?: number;
  /** The list's accessible name. */
  label: string;
  className?: string;
  ref?: Ref<HTMLElement>;
};

type Item = { kind: 'day'; day: string; list: EventEntry[] } | { kind: 'run'; from: string; to: string };

/** The covered empty days strictly between two days, as runs of consecutive days. */
function runsBetween(previous: string, day: string, covered: (day: string) => boolean): Item[] {
  const runs: Item[] = [];
  let from: string | null = null;
  let last = '';
  for (let date = parseDate(previous).add({ days: 1 }); date.compare(parseDate(day)) < 0; date = date.add({ days: 1 })) {
    const key = date.toString();
    if (covered(key)) {
      from ??= key;
      last = key;
    } else if (from) {
      runs.push({ kind: 'run', from, to: last });
      from = null;
    }
  }
  if (from) runs.push({ kind: 'run', from, to: last });
  return runs;
}

const everyDay = () => true;

function items(groups: Map<string, EventEntry[]>, collapse: boolean, covered: (day: string) => boolean = everyDay): Item[] {
  const days = [...groups.keys()].sort();
  const out: Item[] = [];
  days.forEach((day, index) => {
    const previous = days[index - 1];
    if (collapse && previous) out.push(...runsBetween(previous, day, covered));
    out.push({ kind: 'day', day, list: groups.get(day)! });
  });
  return out;
}

function EndOfList({ end, has, auto, isLoading, error, onLoad, label, doneLabel }: { end: End; has?: boolean; auto: boolean; isLoading?: boolean; error?: ReactNode; onLoad?: () => void; label: string; doneLabel?: string }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const canLoad = auto && has && !isLoading && !error && onLoad;
  const load = useRef(onLoad);
  useLayoutEffect(() => {
    load.current = onLoad;
  });
  useEffect(() => {
    const node = sentinel.current;
    if (!node || !canLoad) return undefined;
    return browserListScroll.watchVisible(node, (visible) => {
      if (visible) load.current?.();
    });
  }, [canLoad]);
  return (
    <div ref={sentinel} className="kit-agenda__end" data-end={end}>
      {isLoading ? (
        <div className="kit-agenda__skeletons" aria-hidden="true">
          <span className="kit-agenda__skeleton" />
          <span className="kit-agenda__skeleton" />
          <span className="kit-agenda__skeleton" />
        </div>
      ) : error ? (
        error
      ) : has ? (
        <Button variant="text" onPress={onLoad}>
          {label}
        </Button>
      ) : (
        doneLabel && <p className="kit-agenda__end-label">{doneLabel}</p>
      )}
    </div>
  );
}

/**
 * One linear view of dated entries through time: a spine with a node per day, each day a group under a sticky header
 * band, a now line in today's group, empty runs as one quiet line, and loading at both ends that keeps the reading
 * position. Arrow keys move between rows, Home and End to the loaded ends.
 */
export function Agenda({
  entries,
  today,
  nowMinutes,
  nowLabel,
  initialDay,
  initialScroll = 'auto',
  onOpenEntry,
  entryAction,
  hasEarlier,
  hasLater,
  onLoadEarlier,
  onLoadLater,
  isLoadingEarlier,
  isLoadingLater,
  earlierError,
  laterError,
  emptyRuns = 'hide',
  coveredDays,
  autoLoad,
  emptyRunLabel,
  summarize,
  dayLabel,
  todayLabel,
  renderEntry,
  empty,
  earlierLabel,
  laterLabel,
  jumpToTodayLabel,
  endEarlierLabel,
  endLaterLabel,
  loadedLabel,
  maxMarks = 4,
  label,
  className,
  ref,
}: AgendaProps) {
  const { locale } = useLocale();
  const groups = useMemo(() => byDay(entries), [entries]);
  const list = useMemo(() => items(groups, emptyRuns === 'collapse' && !!emptyRunLabel, coveredDays), [groups, emptyRuns, emptyRunLabel, coveredDays]);
  const days = list.flatMap((item) => (item.kind === 'day' ? [item.day] : []));
  const ordered = list.flatMap((item) => (item.kind === 'day' ? item.list : []));
  const idPrefix = useId();
  const numeral = useMemo(() => {
    const format = new Intl.DateTimeFormat(locale, { day: 'numeric', timeZone: 'UTC' });
    return (day: string) => format.format(parseDate(day).toDate('UTC'));
  }, [locale]);

  const groupRefs = useRef(new Map<string, HTMLElement>());
  const rowRefs = useRef(new Map<string, HTMLElement>());
  const target = (day: string) => days.find((loaded) => loaded >= day) ?? days.at(-1);

  // Scroll the first day into view once, without animation; by default not over a restored or reader's position (#186).
  const placed = useRef(false);
  useLayoutEffect(() => {
    if (placed.current || days.length === 0) return;
    placed.current = true;
    const day = target(initialDay ?? today);
    const node = day ? groupRefs.current.get(day) : undefined;
    if (!node || initialScroll === 'none') return;
    if (initialScroll === 'auto' && browserScrollStart.hasScrolled(node)) return;
    browserListScroll.bringToTop(node, false);
  });

  // Keep the reading position when earlier days arrive above.
  const firstDay = days[0];
  const held = useRef<{ day: string; restore: () => void; stop: () => void } | null>(null);
  useLayoutEffect(() => {
    const was = held.current;
    if (was && firstDay && firstDay < was.day) was.restore();
    if (was?.day === firstDay) return;
    was?.stop();
    const node = firstDay ? groupRefs.current.get(firstDay) : undefined;
    held.current = node && firstDay ? { day: firstDay, ...browserListScroll.hold(node) } : null;
  }, [firstDay]);
  useEffect(() => () => held.current?.stop(), []);

  // Announce a load politely.
  const [announcement, setAnnouncement] = useState('');
  const seen = useRef<{ first?: string; last?: string; count: number }>({ count: days.length });
  useEffect(() => {
    const before = seen.current;
    const added = days.length - before.count;
    if (loadedLabel && added > 0 && before.count > 0) {
      const end = before.first !== undefined && days[0]! < before.first ? 'earlier' : 'later';
      setAnnouncement(loadedLabel(added, end));
    }
    seen.current = { first: days[0], last: days.at(-1), count: days.length };
  }, [days.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // "Jump to today" floats while today's group is out of view.
  const todayTarget = target(today);
  const [todayVisible, setTodayVisible] = useState(true);
  useEffect(() => {
    const node = todayTarget ? groupRefs.current.get(todayTarget) : undefined;
    if (!node) return undefined;
    return browserListScroll.watchVisible(node, setTodayVisible);
  }, [todayTarget]);

  // Roving focus between rows.
  const [focusId, setFocusId] = useState<string | null>(null);
  const current = ordered.some((entry) => entry.id === focusId) ? focusId : ((ordered.find((entry) => entry.day >= today) ?? ordered[0])?.id ?? null);
  const onKeyDown = (event: KeyboardEvent) => {
    if (!current || event.target !== rowRefs.current.get(current)) return;
    const index = ordered.findIndex((entry) => entry.id === current);
    const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: ordered.length - 1 }[event.key];
    if (next === undefined || !ordered[next]) return;
    event.preventDefault();
    setFocusId(ordered[next].id);
    browserFocus.moveTo(rowRefs.current.get(ordered[next].id) ?? null);
  };

  const row = (entry: EventEntry, past: boolean) => (
    <li key={entry.id} className="kit-agenda__row" data-past={past || undefined}>
      {renderEntry ? (
        renderEntry(entry)
      ) : (
        <DefaultEntry
          entry={entry}
          maxMarks={maxMarks}
          onOpen={onOpenEntry}
          tabIndex={entry.id === current ? 0 : -1}
          onFocus={() => setFocusId(entry.id)}
          entryRef={(node) => {
            if (node) rowRefs.current.set(entry.id, node);
            else rowRefs.current.delete(entry.id);
          }}
        />
      )}
      {entryAction && <div className="kit-agenda__action">{entryAction(entry)}</div>}
    </li>
  );

  const group = (day: string, dayEntries: EventEntry[]) => {
    const isToday = day === today;
    const headId = `${idPrefix}-${day}`;
    const nowAt = isToday && nowMinutes !== undefined ? dayEntries.findIndex((entry) => entry.minutes >= nowMinutes) : -1;
    const nowIndex = isToday && nowMinutes !== undefined ? (nowAt === -1 ? dayEntries.length : nowAt) : -1;
    const isPast = (entry: EventEntry, index: number) => day < today || (isToday && nowIndex >= 0 && index < nowIndex);
    return (
      <section
        key={day}
        ref={(node: HTMLElement | null) => {
          if (node) groupRefs.current.set(day, node);
          else groupRefs.current.delete(day);
        }}
        className="kit-agenda__day"
        aria-labelledby={headId}
        data-today={isToday || undefined}
        data-past={day < today || undefined}
      >
        <div className="kit-agenda__band">
          <span className="kit-agenda__node" aria-hidden="true">
            {numeral(day)}
          </span>
          <h3 id={headId} className="kit-agenda__header">
            <span className="kit-agenda__date">{dayLabel(day)}</span>
            {isToday && <span className="kit-agenda__today">{todayLabel}</span>}
            <span className="kit-agenda__count">{summarize(day, dayEntries)}</span>
          </h3>
        </div>
        <ul className="kit-agenda__rows">
          {dayEntries.map((entry, index) => (
            <FragmentWithNow key={entry.id} showNow={index === nowIndex} now={nowMinutes} nowLabel={nowLabel}>
              {row(entry, isPast(entry, index))}
            </FragmentWithNow>
          ))}
          {nowIndex === dayEntries.length && <NowLine now={nowMinutes!} nowLabel={nowLabel} />}
        </ul>
      </section>
    );
  };

  const shownToday = !todayVisible && todayTarget;
  const jumpRef = useRef<HTMLDivElement>(null);
  const keepFocusClear = (event: FocusEvent) => {
    const jump = jumpRef.current;
    if (jump) browserFloatingCover.keepClear(event.target, jump);
  };
  return (
    <section ref={ref} aria-label={label} className={cx('kit-agenda', className)} onKeyDown={onKeyDown} onFocus={keepFocusClear}>
      <VisuallyHidden elementType="div" aria-live="polite">
        {announcement}
      </VisuallyHidden>
      <EndOfList end="earlier" has={hasEarlier} auto={autoLoad?.earlier ?? true} isLoading={isLoadingEarlier} error={earlierError} onLoad={onLoadEarlier} label={earlierLabel} doneLabel={endEarlierLabel} />
      {list.length === 0 && !isLoadingEarlier && !isLoadingLater ? (
        <div className="kit-agenda__empty">{empty}</div>
      ) : (
        list.map((item) =>
          item.kind === 'day' ? (
            group(item.day, item.list)
          ) : (
            <p key={`run-${item.from}`} className="kit-agenda__run">
              <span className="kit-agenda__run-label">{emptyRunLabel!(item.from, item.to)}</span>
            </p>
          ),
        )
      )}
      <EndOfList end="later" has={hasLater} auto={autoLoad?.later ?? true} isLoading={isLoadingLater} error={laterError} onLoad={onLoadLater} label={laterLabel} doneLabel={endLaterLabel} />
      {shownToday && (
        <div ref={jumpRef} className="kit-agenda__jump">
          <IconButton
            variant="tonal"
            label={jumpToTodayLabel}
            icon={
              <svg viewBox={iconViewBox} fill="currentColor">
                <path d={iconPath('today')} />
              </svg>
            }
            onPress={() => {
              const node = groupRefs.current.get(todayTarget);
              if (node) browserListScroll.bringToTop(node, true);
            }}
          />
        </div>
      )}
    </section>
  );
}

function NowLine({ now, nowLabel }: { now: number; nowLabel?: (minutes: number) => string }) {
  return (
    <li className="kit-agenda__now">
      <span className="kit-agenda__now-label">{nowLabel ? nowLabel(now) : ''}</span>
    </li>
  );
}

function FragmentWithNow({ showNow, now, nowLabel, children }: { showNow: boolean; now?: number; nowLabel?: (minutes: number) => string; children: ReactNode }) {
  return (
    <>
      {showNow && now !== undefined && <NowLine now={now} nowLabel={nowLabel} />}
      {children}
    </>
  );
}
