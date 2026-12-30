import type { EventEntry } from './Entry';
export declare const entry: (day: number, time: string, minutes: number, title: string, status: EventEntry["status"], statusLabel: string, markCount?: number) => EventEntry;
export declare const entries: EventEntry[];
export declare const summarize: (_day: string, list: readonly EventEntry[]) => string;
/** The same week with start times for the hour grid, two posts at 9:00 on Tuesday, and one all-day note. */
export declare const hourEntries: EventEntry[];
