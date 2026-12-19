/** Sample entries for the stories and proofs: a December week like a small bakery's posts. */
import { iconPath, iconViewBox, type IconName } from '../../icons';
import type { EventEntry } from './Entry';

const mark = (name: IconName) => (
  <svg viewBox={iconViewBox} fill="currentColor" aria-hidden="true">
    <path d={iconPath(name)} />
  </svg>
);
const accounts: IconName[] = ['mail', 'sms', 'videocam', 'globe', 'person', 'star'];
const marks = (count: number) => Array.from({ length: count }, (_, index) => mark(accounts[index % accounts.length]!));

export const entry = (day: number, time: string, minutes: number, title: string, status: EventEntry['status'], statusLabel: string, markCount = 2): EventEntry => ({
  id: `${day}-${minutes}`,
  day: `2026-12-${String(day).padStart(2, '0')}`,
  time,
  minutes,
  title,
  marks: marks(markCount),
  status,
  statusLabel,
  href: `#entry-${day}-${minutes}`,
});

const thursday = Array.from({ length: 11 }, (_, index) =>
  entry(10, `${7 + index}:00 ${7 + index < 12 ? 'AM' : 'PM'}`.replace(/^1[3-9]|^2\d/, (hour) => String(Number(hour) - 12)), (7 + index) * 60, `Thursday post ${index + 1}`, 'scheduled', 'Scheduled', 1),
);
thursday[8] = { ...thursday[8]!, status: 'draft', statusLabel: 'Draft' };

export const entries: EventEntry[] = [
  entry(7, '9:00 AM', 540, 'Holiday hours: closed 24–27 December.', 'attention', '1 of 10 needs you', 10),
  entry(8, '8:00 AM', 480, 'Rye is back on the shelves.', 'done', 'Published', 1),
  entry(8, '10:00 AM', 600, 'Shaping 40 baguettes in 60 seconds', 'done', 'Published', 1),
  entry(9, '8:30 AM', 510, 'Ovens on since 4.', 'done', 'Published', 1),
  entry(9, '12:00 PM', 720, 'Sourdough is back Saturday. Pre-order by Friday noon.', 'attention', 'Needs attention', 4),
  entry(9, '5:00 PM', 1020, 'Last call for cinnamon knots.', 'scheduled', 'Scheduled', 2),
  entry(9, '6:00 PM', 1080, 'No text yet.', 'draft', 'Draft', 0),
  ...thursday,
  entry(11, '7:00 AM', 420, 'Last day for stollen orders.', 'scheduled', 'Scheduled', 2),
  entry(11, '9:00 AM', 540, 'Friday bread list.', 'projected', 'Repeats', 2),
  entry(12, '9:00 AM', 540, 'Holiday market at Old Town, 10 to 4.', 'scheduled', 'Scheduled', 4),
  entry(2, '2:00 PM', 840, 'Gift guide', 'attention', 'Needs attention', 4),
  { ...entry(14, '9:00 AM', 540, 'Weekly bread list', 'scheduled', 'Scheduled', 1), repeats: 'Repeats' },
  entry(31, '6:00 PM', 1080, 'Happy new year from both shops', 'scheduled', 'Scheduled', 2),
];

export const summarize = (_day: string, list: readonly EventEntry[]) => {
  const drafts = list.filter((item) => item.status === 'draft').length;
  const posts = `${list.length} ${list.length === 1 ? 'post' : 'posts'}`;
  return drafts > 0 ? `${posts} · ${drafts} draft` : posts;
};


const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** The same week with start times for the hour grid, two posts at 9:00 on Tuesday, and one all-day note. */
export const hourEntries: EventEntry[] = [
  ...entries.map((item) => ({ ...item, start: `${item.day}T${clock(item.minutes)}` })),
  { ...entry(8, '9:00 AM', 540, 'Advent window number 8', 'scheduled', 'Scheduled', 1), start: '2026-12-08T09:00' },
  { ...entry(8, '9:00 AM', 540, 'Gingerbread class sign-up', 'draft', 'Draft', 1), id: '8-540-b', start: '2026-12-08T09:00' },
  { ...entry(11, 'All day', 0, 'Market stall all weekend', 'scheduled', 'Scheduled', 1), id: '11-all-day' },
];
