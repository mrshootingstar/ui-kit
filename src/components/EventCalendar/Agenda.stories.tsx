import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import { Button } from '../Button';
import { Agenda, type AgendaProps } from './Agenda';
import type { EventEntry } from './Entry';
import { entries, entry, summarize } from './EventCalendar.sample';

const docs = `
One linear view of dated entries (the \`EventEntry\` of \`EventCalendar\`) through time: a spine at the inline start with a node per day; each day a \`section\` with an h3 header band (the date said once, \`dayLabel\`, and its \`summarize\` count) that sticks under \`--kit-comp-agenda-sticky-top\`, and a \`ul\` of rows hung off the spine.

- **Rows:** one line in a wide agenda (time, title, marks, status glyph and word), two lines in a narrow one (a phone or large text, under 37.5rem). A row is one link or button at least 48px tall; \`entryAction(entry)\` adds one action at its end, outside the link. Rows before now are in secondary ink.
- **Today:** the visible \`todayLabel\` in its header and a 2px ring on its node, not a colour of its own. With \`nowMinutes\`, a 2px now line with \`nowLabel\` crosses the spine between earlier and later rows. "Jump to today" (\`jumpToTodayLabel\`, a tonal button) is a 48px tonal glyph square (its label is its name and tooltip) floating in the spine's gutter while today's group is out of view, so it never covers a day band, a row or its action.
- **Ends:** \`hasEarlier\` / \`hasLater\` show a button that loads more, and \`onLoadEarlier\` / \`onLoadLater\` are also called when an end scrolls into view; \`isLoading*\` draws skeleton rows, \`*Error\` shows in place, and \`endEarlierLabel\` / \`endLaterLabel\` mark an end with nothing more. Loading earlier days keeps the reading position (the agenda holds it itself, so it works where the browser does not anchor scrolling). \`loadedLabel(days, end)\` is announced politely.
- **Empty runs:** \`emptyRuns="collapse"\` with \`emptyRunLabel(from, to)\` shows loaded days with nothing as one quiet line; \`empty\` shows when there are no entries at all.
- **Keyboard:** one row is in the tab order; arrow up and down move between rows, Home and End to the loaded ends.

**Props:** \`entries\`, \`today\`, \`nowMinutes\`, \`nowLabel\`, \`initialDay\`, \`initialScroll\` (\`auto\` by default: the first entries scroll \`initialDay\` to the top only while the agenda's scroller is still at its start, so a position a router restored on Back, or one the reader scrolled to while the entries loaded, is kept; \`day\`: always; \`none\`: never), \`onOpenEntry\`, \`entryAction\`, \`hasEarlier\`, \`hasLater\`, \`onLoadEarlier\`, \`onLoadLater\`, \`isLoadingEarlier\`, \`isLoadingLater\`, \`earlierError\`, \`laterError\`, \`emptyRuns\`, \`emptyRunLabel\`, \`summarize\`, \`dayLabel\`, \`todayLabel\`, \`renderEntry\`, \`empty\`, \`earlierLabel\`, \`laterLabel\`, \`jumpToTodayLabel\`, \`endEarlierLabel\`, \`endLaterLabel\`, \`loadedLabel\`, \`maxMarks\`, \`label\`, \`className\`, \`ref\`.

**Classes:** \`kit-agenda\`, \`__day\`, \`__band\`, \`__node\`, \`__header\`, \`__date\`, \`__today\`, \`__count\`, \`__rows\`, \`__row\`, \`__action\`, \`__now\`, \`__now-label\`, \`__run\`, \`__run-label\`, \`__end\`, \`__end-label\`, \`__skeletons\`, \`__skeleton\`, \`__empty\`, \`__jump\`; rows hold the \`kit-event\` entry.

**State hooks:** day \`[data-today]\`, \`[data-past]\`; row \`[data-past]\`; end \`[data-end]\`.

**Custom properties:** \`--kit-comp-agenda-*\`; the app sets \`--kit-comp-agenda-sticky-top\` to its own sticky bars' height.
`;

const earlier: EventEntry[] = [
  entry(1, '10:00 AM', 600, 'Advent calendar, door one.', 'done', 'Published', 1),
  entry(3, '9:00 AM', 540, 'Stollen season starts.', 'done', 'Published', 3),
];
const dayLabel = (day: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
const short = (day: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));

function LoadingAgenda(props: Partial<AgendaProps>) {
  const [loaded, setLoaded] = useState(entries);
  const [hasEarlier, setHasEarlier] = useState(true);
  return (
    <Agenda
      label="Agenda"
      entries={loaded}
      today="2026-12-09"
      nowMinutes={14 * 60 + 40}
      nowLabel={() => 'Now 2:40 PM'}
      entryAction={(item) => (item.status === 'attention' ? <Button variant="outlined">Retry now</Button> : null)}
      hasEarlier={hasEarlier}
      onLoadEarlier={() => {
        setLoaded((current) => [...earlier, ...current]);
        setHasEarlier(false);
      }}
      emptyRuns="collapse"
      emptyRunLabel={(from, to) => (from === to ? `Nothing planned ${short(from)}` : `Nothing planned ${short(from)} – ${short(to)}`)}
      summarize={summarize}
      dayLabel={dayLabel}
      todayLabel="Today"
      earlierLabel="Load earlier"
      laterLabel="Load later"
      jumpToTodayLabel="Jump to today"
      endEarlierLabel="Nothing earlier"
      endLaterLabel="Nothing planned after 31 December"
      loadedLabel={(days, end) => `Loaded ${days} ${end} days`}
      {...props}
    />
  );
}

const meta = {
  title: 'Components/Agenda',
  component: Agenda,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Agenda>;

export default meta;
type Story = StoryObj<typeof meta>;

const placeholder = { args: {} as AgendaProps };

/** December from the 2nd, scrolled to today; the earlier end loads two more days and keeps the reading position. */
export const Default: Story = { ...placeholder, render: () => <LoadingAgenda /> };

export const LoadingEarlier: Story = { ...placeholder, render: () => <LoadingAgenda isLoadingEarlier initialDay="2026-12-02" /> };

/** One day's entries beside a calendar: one group, no ends. */
export const OneDay: Story = {
  ...placeholder,
  render: () => <LoadingAgenda entries={entries.filter((item) => item.day === '2026-12-10')} hasEarlier={false} endEarlierLabel={undefined} endLaterLabel={undefined} emptyRuns="hide" />,
};

/** Entries that arrive after the page was scrolled, as when a router restores the scroll on Back before the data loads: the agenda keeps that position (#186). */
function LateEntries() {
  const [loaded, setLoaded] = useState<EventEntry[]>([]);
  useEffect(() => {
    const timer = setTimeout(() => setLoaded(entries), 1000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div data-proof="late-entries" style={{ minBlockSize: '300vh' }}>
      <LoadingAgenda entries={loaded} hasEarlier={false} />
    </div>
  );
}

export const RestoredScroll: Story = { ...placeholder, render: () => <LateEntries /> };

export const Empty: Story = { ...placeholder, render: () => <LoadingAgenda entries={[]} hasEarlier={false} empty={<p>Nothing planned yet. Posts you schedule show here.</p>} /> };
