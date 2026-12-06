import { createContext, useContext, type ReactNode, type Ref } from 'react';
import { VisuallyHidden } from 'react-aria-components';
import { cx } from '../../internal';

/** A node's marker, a shape as well as a colour: a filled disc, a ring, an error square or the end bar. */
export type TimelineMarker = 'filled' | 'ring' | 'error' | 'end';

/** The words read for each marker; translate them with the rest of the UI. */
export type TimelineMarkerLabels = Record<TimelineMarker, string>;

export type TimelineProps = {
  /** The list's accessible name. */
  label: string;
  /** "done", "upcoming", "needs attention" and "end" by default; a node's `markerLabel` overrides its own. */
  markerLabels?: TimelineMarkerLabels;
  /** The nodes, as `Timeline.Node` elements, in order. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLOListElement>;
};

const defaultMarkerLabels: TimelineMarkerLabels = { filled: 'done', ring: 'upcoming', error: 'needs attention', end: 'end' };
const Labels = createContext(defaultMarkerLabels);

/**
 * An ordered sequence on a vertical rail: each node a marker, an optional time line and any content,
 * such as fields. Content sets the height and the rail stretches with it; nothing scrolls inside.
 */
function TimelineRoot({ label, markerLabels = defaultMarkerLabels, children, className, ref }: TimelineProps) {
  return (
    <ol ref={ref} aria-label={label} className={cx('kit-timeline', className)}>
      <Labels.Provider value={markerLabels}>{children}</Labels.Provider>
    </ol>
  );
}

export type TimelineNodeProps = {
  marker?: TimelineMarker;
  /** Read after the time in place of the timeline's word for this marker. */
  markerLabel?: string;
  /** A line beside the marker, such as a time; tertiary text by default. */
  time?: ReactNode;
  /**
   * Content on the rail's line before this node and after the one above, such as the wait between them.
   * It belongs to this node's list item, not an item of its own.
   */
  connector?: ReactNode;
  children?: ReactNode;
  className?: string;
};

/** One node of the sequence: its marker on the rail, then its time and content. */
function TimelineNode({ marker = 'ring', markerLabel, time, connector, children, className }: TimelineNodeProps) {
  const labels = useContext(Labels);
  return (
    <li className={cx('kit-timeline__node', className)} data-marker={marker}>
      {connector != null && (
        <>
          <span className="kit-timeline__rail kit-timeline__rail--connector" aria-hidden="true" />
          <div className="kit-timeline__connector">{connector}</div>
        </>
      )}
      <span className="kit-timeline__rail" aria-hidden="true">
        <span className="kit-timeline__line kit-timeline__line--before" />
        <span className="kit-timeline__marker" />
        <span className="kit-timeline__line kit-timeline__line--after" />
      </span>
      <div className="kit-timeline__body">
        {time != null && <div className="kit-timeline__time">{time}</div>}
        <VisuallyHidden elementType="span">{markerLabel ?? labels[marker]}</VisuallyHidden>
        {children}
      </div>
    </li>
  );
}

export const Timeline = /*#__PURE__*/ Object.assign(TimelineRoot, { Node: TimelineNode });
