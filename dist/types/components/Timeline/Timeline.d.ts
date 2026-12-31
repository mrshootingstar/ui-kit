import { type ReactNode, type Ref } from 'react';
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
/**
 * An ordered sequence on a vertical rail: each node a marker, an optional time line and any content,
 * such as fields. Content sets the height and the rail stretches with it; nothing scrolls inside.
 */
declare function TimelineRoot({ label, markerLabels, children, className, ref }: TimelineProps): import("react").JSX.Element;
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
declare function TimelineNode({ marker, markerLabel, time, connector, children, className }: TimelineNodeProps): import("react").JSX.Element;
export declare const Timeline: typeof TimelineRoot & {
    Node: typeof TimelineNode;
};
export {};
