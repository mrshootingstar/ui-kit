import { type ReactNode, type RefObject } from 'react';
import type { FocusPort, ScrollWithinPort } from '../../ports';
import { type WeekStart } from './days';
import { type EventEntry } from './Entry';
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
/**
 * The week or one day as an hour grid: a head per day, an all-day row for entries without a `start`, then one row per
 * slot. Arrow keys move between heads and slots; a slot press starts there; an entry's Move button, then the arrow
 * keys and Enter, moves it, or a pointer drags it.
 */
export declare function HourGrid({ days, entries, today, selected, startHour, endHour, slotMinutes, scrollToHour, nowMinutes, nowLabel, allDayLabel, onSlot, emptySlotLabel, onMoveEntry, canMove, moveLabel, moveHint, onAnchorChange, onSelect, onOpenDay, onOpenEntry, renderEntry, maxMarks, summarize, emptyDayLabel, emptyDayLabelFor, todayLabel, firstDayOfWeek, isLoading, root, focus, scroll, }: HourGridProps): import("react").JSX.Element;
