import type { EventEntry } from './Entry';
export declare const entry: (day: number, time: string, minutes: number, title: string, status: EventEntry["status"], statusLabel: string, markCount?: number) => EventEntry;
export declare const entries: EventEntry[];
export declare const summarize: (_day: string, list: readonly EventEntry[]) => string;
