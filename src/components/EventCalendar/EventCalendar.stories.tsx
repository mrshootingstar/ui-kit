import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { entries, hourEntries, summarize } from './EventCalendar.sample';
import type { EventEntry } from './Entry';
import { EventCalendar, type EventCalendarProps } from './EventCalendar';

const docs = `
A calendar the app feeds with dated entries instead of rendering cells itself: \`view="week"\` shows seven day columns, or the same week as a compact strip; \`view="month"\` a month grid. All three come from the same \`entries\` (\`{ id, day, time, minutes, title, marks, status, statusLabel, href? }\`).

- **Each day** shows how full it is: the \`summarize\` line in text, and a meter of one square per entry on one fixed scale (\`meter.max\`, 10 by default; \`aria-hidden\`); \`meterCount(day, entries)\` returns \`{ filled, partial }\` instead, partial squares in a lighter fill, such as drafts. An empty week day shows \`emptyDayLabel\`; an empty month day its numeral only, never a zero.
- **Today** is the visible \`todayLabel\` and a 2px outline (plus the tertiary head strip in columns and wide month cells), never a fill alone; \`aria-current="date"\`. **Selected** is the secondary-container fill, a 2px outline and a check; \`aria-selected\`. The secondary container marks selection only.
- **Overflow:** a day over \`maxPerDay\` (6 in the week, 3 in the month) lists one fewer and a button, \`viewAll(total)\` or \`more(hidden)\`, that calls \`onOpenDay\`.
- **Entries:** time, title (2 lines in columns, 1 in month cells), marks folding to "+N" past \`maxMarks\`, and a status glyph with its word; \`draft\` and \`projected\` add a dashed outline. Each is one link (\`href\`) or button (\`onOpenEntry\`), at least 48px. \`renderEntry\` replaces the default.
- **Layouts:** \`weekLayout="auto"\` shows the strip when a column would be under 7.5rem (a phone, or large text); strip cells are at least 48 × 64 and select (\`onSelect\`), column heads open the day (\`onOpenDay\`). A month under 75rem wide puts an entry's title under its time; under 50rem it drops its entries for the count figure and the most urgent status glyph (plus the draft glyph); under 30rem its weekday heads are single letters.
- **Keyboard:** \`role="grid"\`; arrow keys move the day (up and down by week in the month, and by day in a week the page stacks as rows, with \`weekKeyAxis="both"\`), Home and End to the week's ends, Page Up and Page Down by week or month; Enter or Space selects or opens; Tab enters the focused day's entries. A move outside the span calls \`onAnchorChange\`.
- **Hour grid:** \`grid="hours"\` draws the week (or, with \`hourSpan="day"\`, the \`anchor\` day) as a time column and a column per day, one row per \`slotMinutes\` slot (30 by default) from \`startHour\` to \`endHour\` (0 to 24), scrolling inside itself (\`--kit-comp-event-calendar-hours-max-height\`) under sticky day heads; \`scrollToHour\` scrolls there on mount without moving the page. Each entry with a \`start\` (a local ISO date-time) sits in the slot that holds it; entries at one time sit side by side and never overlap; entries without one sit in an all-day row headed \`allDayLabel\`. \`nowMinutes\` draws a line at the current time on today (\`nowLabel\` names it). Where the week columns would fall back to the strip (\`weekLayout\`: a phone, or large text), the strip shows instead; the one-day grid never falls back.
- **Slots:** with \`onSlot\`, each slot is a target of at least 24 × 24 named by its weekday and time, plus \`emptySlotLabel\` when empty ("Tuesday 9:30 AM, empty"); a click, Enter or Space calls \`onSlot(dateTime)\`. Arrow keys move one tab stop between heads and slots (up and down by slot), and past the week call \`onAnchorChange\`.
- **Moving:** with \`onMoveEntry\`, each timed entry \`canMove\` allows can be dragged to another slot (React Aria's \`useDrag\` and \`useDrop\`) and has a Move button (\`moveLabel\`): press it, and the arrow keys choose a slot (its dashed outline, \`moveHint\` read with each), Enter or Space drops there and calls \`onMoveEntry(id, toDateTime)\`, Escape cancels and returns to the Move button. Dropping where it was reports nothing.
- **Loading and errors:** \`isLoading\` draws skeleton entries and sets \`aria-busy\`; \`error\` replaces the grid.

**Props:** \`view\`, \`anchor\`, \`onAnchorChange\`, \`entries\`, \`today\`, \`selected\`, \`onSelect\`, \`onOpenDay\`, \`onOpenEntry\`, \`firstDayOfWeek\` (\`mon\` | \`sun\`), \`weekLayout\`, \`weekKeyAxis\` (\`horizontal\` | \`both\`), \`maxPerDay\`, \`maxMarks\`, \`viewAll\`, \`more\`, \`summarize\`, \`emptyDayLabel\`, \`emptyDayLabelFor\`, \`todayLabel\`, \`meter\`, \`meterCount\`, \`renderEntry\`, \`isLoading\`, \`error\`, \`label\`, \`className\`, \`ref\`; the hour grid's \`grid\` (\`days\` | \`hours\`), \`hourSpan\` (\`week\` | \`day\`), \`startHour\`, \`endHour\`, \`slotMinutes\`, \`scrollToHour\`, \`nowMinutes\`, \`nowLabel\`, \`allDayLabel\`, \`onSlot\`, \`emptySlotLabel\`, \`onMoveEntry\`, \`canMove\`, \`moveLabel\`, \`moveHint\`; and \`start\` on each entry.

**Classes:** \`kit-event-calendar\`, \`__row\`, \`__weekdays\`, \`__weekday-head\` (its \`__weekday-short\` and, in narrow months, \`__weekday-narrow\` name), \`__day\`, \`__head\`, \`__weekday\`, \`__numeral\`, \`__today\`, \`__summary\`, \`__count\`, \`__check\`, \`__meter\`, \`__meter-step\`, \`__glyphs\`, \`__glyph\`, \`__entries\`, \`__entry\`, \`__overflow\`, \`__skeleton\`, \`__error\`; the hour grid's \`__hour-row\`, \`__corner\`, \`__column-head\`, \`__time\`, \`__all-day\`, \`__slot\`, \`__slot-target\`, \`__slot-entries\`, \`__move\`, \`__move-glyph\`, \`__now\`; entries \`kit-event\`, \`kit-event__time\`, \`__title\`, \`__marks\`, \`__mark\`, \`__more\`, \`__status\`, \`__status-word\`, \`__glyph\`.

**State hooks:** root \`[data-layout]\` (\`columns\` | \`strip\` | \`month\` | \`hours\`); day \`[data-today]\`, \`[data-selected]\`, \`[data-outside]\`, \`[data-empty]\`, \`[data-attention]\`; entry \`[data-status]\`; meter step \`[data-filled]\`, \`[data-partial]\`; hour grid column head \`[data-today]\`, \`[data-selected]\`; slot \`[data-today]\`, \`[data-hour]\` (starts an hour), \`[data-drop-target]\` (a dragged or keyboard-moved entry would land there); hour grid entry \`[data-moving]\`.

**Custom properties:** \`--kit-comp-event-calendar-*\`, such as \`-meter\`, \`-meter-partial\` and \`-meter-empty\`; the hour grid's \`-hours-max-height\`, \`-slot-min-height\`, \`-slot-gap\`, \`-slot-entry-min-width\`, \`-now\`, \`-now-width\` and \`-drop-target\`.
`;

function Calendar(props: Partial<EventCalendarProps> & { view: EventCalendarProps['view'] }) {
  const [anchor, setAnchor] = useState('2026-12-09');
  const [selected, setSelected] = useState<string | null>('2026-12-10');
  return (
    <EventCalendar
      label={props.view === 'week' ? 'Week of 7 December' : 'December 2026'}
      anchor={anchor}
      onAnchorChange={setAnchor}
      entries={entries}
      today="2026-12-09"
      selected={selected}
      onSelect={setSelected}
      onOpenDay={setSelected}
      viewAll={(total) => `View all ${total} posts`}
      more={(hidden) => `+${hidden} more`}
      summarize={summarize}
      emptyDayLabel="Nothing planned"
      todayLabel="Today"
      {...props}
    />
  );
}

const meta = {
  title: 'Components/EventCalendar',
  component: EventCalendar,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof EventCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

const placeholder = { args: {} as EventCalendarProps };

/** The week as seven columns; Thursday overflows to "View all 11 posts". On a phone, or at large text, it is the strip. */
export const Week: Story = {
  ...placeholder,
  render: () => <Calendar view="week" />,
  play: async ({ canvasElement }) => {
    const grid = within(canvasElement).getByRole('grid', { name: 'Week of 7 December' });
    await expect(within(grid).getAllByRole('gridcell')).toHaveLength(7);
  },
};

/** The same week forced to the strip, as on a phone: each cell selects its day. */
export const WeekStrip: Story = { ...placeholder, render: () => <Calendar view="week" weekLayout="strip" /> };

const countDrafts = (_day: string, list: readonly EventEntry[]) => {
  const partial = list.filter((item) => item.status === 'draft').length;
  return { filled: list.length - partial, partial };
};

/** Drafts as lighter squares after the filled ones: Wednesday shows three filled and one partial. */
export const PartialMeter: Story = { ...placeholder, render: () => <Calendar view="week" meterCount={countDrafts} /> };

/** The same meter in the strip. */
export const PartialMeterStrip: Story = { ...placeholder, render: () => <Calendar view="week" weekLayout="strip" meterCount={countDrafts} /> };

export const Month: Story = {
  ...placeholder,
  render: () => <Calendar view="month" />,
  play: async ({ canvasElement }) => {
    const grid = within(canvasElement).getByRole('grid', { name: 'December 2026' });
    await userEvent.click(within(grid).getByRole('button', { name: /^Tuesday, December 15/ }));
    await expect(within(grid).getByRole('button', { name: /^Tuesday, December 15/ }).closest('[role="gridcell"]')).toHaveAttribute('aria-selected', 'true');
  },
};

export const Loading: Story = { ...placeholder, render: () => <Calendar view="week" weekLayout="columns" isLoading /> };

export const Failed: Story = {
  ...placeholder,
  render: () => <Calendar view="week" error={<p>The week could not load. Reload the page to try again.</p>} />,
};

const atStart = (item: EventEntry, to: string): EventEntry => {
  const minutes = Number(to.slice(11, 13)) * 60 + Number(to.slice(14, 16));
  return { ...item, start: to.slice(0, 16), day: to.slice(0, 10), minutes, time: to.slice(11, 16) };
};

/** An hour grid that keeps its own entries: a slot press shows its time, a move moves the entry. */
function HourCalendar(props: Partial<EventCalendarProps>) {
  const [list, setList] = useState<readonly EventEntry[]>(hourEntries);
  const [slot, setSlot] = useState('none');
  const [moved, setMoved] = useState('none');
  return (
    <div>
      <Calendar
        view="week"
        grid="hours"
        entries={list}
        startHour={7}
        endHour={20}
        scrollToHour={8}
        nowMinutes={14 * 60 + 40}
        nowLabel={() => 'Now 2:40 PM'}
        allDayLabel="All day"
        onSlot={setSlot}
        emptySlotLabel="empty"
        onMoveEntry={(id, to) => {
          setMoved(`${id} to ${to}`);
          setList((current) => current.map((item) => (item.id === id ? atStart(item, to) : item)));
        }}
        canMove={(item) => item.status !== 'done'}
        moveLabel={(item) => `Move ${item.title}`}
        moveHint="Arrow keys choose a time, Enter moves it here, Escape cancels"
        {...props}
      />
      <p data-proof="hour-calendar-log">{`Slot: ${slot}. Moved: ${moved}.`}</p>
    </div>
  );
}

/** The week as an hour grid from 7 AM to 8 PM, scrolled to 8 AM, with the now line on today; press an empty slot to start there. */
export const WeekHours: Story = { ...placeholder, render: () => <HourCalendar /> };

/** One day, the anchor, as an hour grid. */
export const DayHours: Story = { ...placeholder, render: () => <HourCalendar hourSpan="day" anchor="2026-12-08" /> };

/** Tuesday's two 9:00 posts sit side by side in one slot; the market stall has no time, so it sits in the all-day row. */
export const OverlappingEntries: Story = { ...placeholder, render: () => <HourCalendar startHour={8} endHour={11} scrollToHour={undefined} /> };

/** Drag an entry by pointer to another slot; published entries (`canMove`) stay put and have no Move button. */
export const DragToMove: Story = { ...placeholder, render: () => <HourCalendar startHour={8} endHour={13} scrollToHour={undefined} /> };

/** Press an entry's Move button, choose a slot with the arrow keys, Enter to drop, Escape to cancel. */
export const KeyboardMove: Story = { ...placeholder, render: () => <HourCalendar startHour={8} endHour={13} scrollToHour={undefined} /> };

/** In a phone-width pane the week's hour grid falls back to the strip, as `weekLayout="auto"` does. */
export const HoursPhoneFallback: Story = {
  ...placeholder,
  render: () => (
    <div style={{ inlineSize: 360 }}>
      <HourCalendar />
    </div>
  ),
};
