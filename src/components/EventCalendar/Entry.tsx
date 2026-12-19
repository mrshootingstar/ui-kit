import type { MouseEvent, ReactNode, Ref } from 'react';
import { Button as AriaButton, VisuallyHidden } from 'react-aria-components';
import { iconCheck, iconEditNote, iconRepeat, iconSchedule, iconSync, iconViewBox, iconWarning } from '../../icons';
import type { EventStatus } from './days';

/** One dated item the calendar and the agenda list. */
export type EventEntry = {
  id: string;
  /** The ISO day in the person's time zone. */
  day: string;
  /** The time as shown, such as "9:00 AM". */
  time: string;
  /** Minutes after midnight; orders the day's entries. */
  minutes: number;
  /** The first line; clamped to two lines in week columns and one in month cells. */
  title: string;
  /** One small mark per sub-target, such as account icons; past `maxMarks` they fold to "+N". */
  marks: readonly ReactNode[];
  /** The most urgent status across the entry's sub-targets. */
  status: EventStatus;
  /** The visible word for the status, such as "Needs attention" or "1 of 10 needs you". */
  statusLabel: string;
  /**
   * Marks an entry made by a repeating rule: the word, such as "Repeats", said after the status and
   * drawn as the repeat glyph (once only, when the status is already `projected`). Translate it.
   */
  repeats?: string;
  href?: string;
  /**
   * When the entry starts, as a local ISO date-time without an offset, such as `2026-12-09T09:30`; it places the
   * entry in the hour grid (`grid="hours"`), and should agree with `day` and `minutes`. Left out, the hour grid lists
   * the entry in its day's all-day row.
   */
  start?: string;
};

const statusGlyphs: Record<EventStatus, string> = {
  scheduled: iconSchedule,
  'in-progress': iconSync,
  done: iconCheck,
  attention: iconWarning,
  draft: iconEditNote,
  projected: iconRepeat,
};

/** A status's glyph, decorative: the status word always sits beside it. */
export function StatusGlyph({ status, className = 'kit-event__glyph' }: { status: EventStatus; className?: string }) {
  return (
    <svg className={className} data-status={status} viewBox={iconViewBox} fill="currentColor" aria-hidden="true">
      <path d={statusGlyphs[status]} />
    </svg>
  );
}

function Marks({ marks, max }: { marks: readonly ReactNode[]; max: number }) {
  if (marks.length === 0) return null;
  const folds = marks.length > max;
  const shown = folds ? marks.slice(0, Math.max(0, max - 1)) : marks;
  return (
    <span className="kit-event__marks">
      {shown.map((mark, index) => (
        <span key={index} className="kit-event__mark">
          {mark}
        </span>
      ))}
      {folds && <span className="kit-event__more">{`+${marks.length - shown.length}`}</span>}
    </span>
  );
}

/** A plain primary click, which `onOpen` routes in place of the browser; new-tab and other modified clicks stay native. */
const isPlainClick = (event: MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/** The default entry: time, title, marks and the status glyph with its word, as one link or button. */
export function DefaultEntry({
  entry,
  maxMarks,
  onOpen,
  tabIndex,
  entryRef,
  onFocus,
}: {
  entry: EventEntry;
  maxMarks: number;
  onOpen?: (id: string) => void;
  tabIndex: number;
  entryRef?: Ref<HTMLAnchorElement & HTMLButtonElement>;
  onFocus?: () => void;
}) {
  const body = (
    <>
      <span className="kit-event__time">{entry.time}</span>
      <span className="kit-event__title">{entry.title}</span>
      <Marks marks={entry.marks} max={maxMarks} />
      <span className="kit-event__status">
        <StatusGlyph status={entry.status} />
        <span className="kit-event__status-word">{entry.statusLabel}</span>
        {entry.repeats && (
          <>
            {entry.status !== 'projected' && <StatusGlyph status="projected" className="kit-event__glyph kit-event__repeats" />}
            <VisuallyHidden elementType="span">{`, ${entry.repeats}`}</VisuallyHidden>
          </>
        )}
      </span>
    </>
  );
  const shared = { className: 'kit-event', 'data-status': entry.status } as const;
  if (entry.href)
    return (
      <a
        {...shared}
        ref={entryRef}
        href={entry.href}
        tabIndex={tabIndex}
        onFocus={onFocus}
        onClick={
          onOpen &&
          ((event) => {
            if (!isPlainClick(event)) return;
            event.preventDefault();
            onOpen(entry.id);
          })
        }
      >
        {body}
      </a>
    );
  if (onOpen)
    return (
      <AriaButton {...shared} ref={entryRef} excludeFromTabOrder={tabIndex < 0} onFocus={onFocus} onPress={() => onOpen(entry.id)}>
        {body}
      </AriaButton>
    );
  return <span {...shared}>{body}</span>;
}
