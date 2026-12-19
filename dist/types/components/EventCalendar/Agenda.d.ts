import { type ReactNode, type Ref } from 'react';
import { type EventEntry } from './Entry';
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
    autoLoad?: {
        earlier?: boolean;
        later?: boolean;
    };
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
/**
 * One linear view of dated entries through time: a spine with a node per day, each day a group under a sticky header
 * band, a now line in today's group, empty runs as one quiet line, and loading at both ends that keeps the reading
 * position. Arrow keys move between rows, Home and End to the loaded ends.
 */
export declare function Agenda({ entries, today, nowMinutes, nowLabel, initialDay, initialScroll, onOpenEntry, entryAction, hasEarlier, hasLater, onLoadEarlier, onLoadLater, isLoadingEarlier, isLoadingLater, earlierError, laterError, emptyRuns, coveredDays, autoLoad, emptyRunLabel, summarize, dayLabel, todayLabel, renderEntry, empty, earlierLabel, laterLabel, jumpToTodayLabel, endEarlierLabel, endLaterLabel, loadedLabel, maxMarks, label, className, ref, }: AgendaProps): import("react").JSX.Element;
export {};
