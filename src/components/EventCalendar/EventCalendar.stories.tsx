import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { entries, summarize } from './EventCalendar.sample';
import { EventCalendar, type EventCalendarProps } from './EventCalendar';

const docs = `
A calendar the app feeds with dated entries instead of rendering cells itself: \`view="week"\` shows seven day columns, or the same week as a compact strip; \`view="month"\` a month grid. All three come from the same \`entries\` (\`{ id, day, time, minutes, title, marks, status, statusLabel, href? }\`).

- **Each day** shows how full it is: the \`summarize\` line in text, and a meter of one square per entry on one fixed scale (\`meter.max\`, 10 by default; \`aria-hidden\`). An empty week day shows \`emptyDayLabel\`; an empty month day its numeral only, never a zero.
- **Today** is the visible \`todayLabel\` and a 2px outline (plus the tertiary head strip in columns and wide month cells), never a fill alone; \`aria-current="date"\`. **Selected** is the secondary-container fill, a 2px outline and a check; \`aria-selected\`. The secondary container marks selection only.
- **Overflow:** a day over \`maxPerDay\` (6 in the week, 3 in the month) lists one fewer and a button, \`viewAll(total)\` or \`more(hidden)\`, that calls \`onOpenDay\`.
- **Entries:** time, title (2 lines in columns, 1 in month cells), marks folding to "+N" past \`maxMarks\`, and a status glyph with its word; \`draft\` and \`projected\` add a dashed outline. Each is one link (\`href\`) or button (\`onOpenEntry\`), at least 48px. \`renderEntry\` replaces the default.
- **Layouts:** \`weekLayout="auto"\` shows the strip when a column would be under 7.5rem (a phone, or large text); strip cells are at least 48 × 64 and select (\`onSelect\`), column heads open the day (\`onOpenDay\`). Month cells under 7.5rem drop their entries for the count figure and the most urgent status glyph (plus the draft glyph).
- **Keyboard:** \`role="grid"\`; arrow keys move the day (up and down by week in the month), Home and End to the week's ends, Page Up and Page Down by week or month; Enter or Space selects or opens; Tab enters the focused day's entries. A move outside the span calls \`onAnchorChange\`.
- **Loading and errors:** \`isLoading\` draws skeleton entries and sets \`aria-busy\`; \`error\` replaces the grid.

**Props:** \`view\`, \`anchor\`, \`onAnchorChange\`, \`entries\`, \`today\`, \`selected\`, \`onSelect\`, \`onOpenDay\`, \`onOpenEntry\`, \`firstDayOfWeek\` (\`mon\` | \`sun\`), \`weekLayout\`, \`maxPerDay\`, \`maxMarks\`, \`viewAll\`, \`more\`, \`summarize\`, \`emptyDayLabel\`, \`emptyDayLabelFor\`, \`todayLabel\`, \`meter\`, \`renderEntry\`, \`isLoading\`, \`error\`, \`label\`, \`className\`, \`ref\`.

**Classes:** \`kit-event-calendar\`, \`__row\`, \`__weekdays\`, \`__weekday-head\`, \`__day\`, \`__head\`, \`__weekday\`, \`__numeral\`, \`__today\`, \`__summary\`, \`__count\`, \`__check\`, \`__meter\`, \`__meter-step\`, \`__glyphs\`, \`__glyph\`, \`__entries\`, \`__entry\`, \`__overflow\`, \`__skeleton\`, \`__error\`; entries \`kit-event\`, \`kit-event__time\`, \`__title\`, \`__marks\`, \`__mark\`, \`__more\`, \`__status\`, \`__status-word\`, \`__glyph\`.

**State hooks:** root \`[data-layout]\` (\`columns\` | \`strip\` | \`month\`); day \`[data-today]\`, \`[data-selected]\`, \`[data-outside]\`, \`[data-empty]\`, \`[data-attention]\`; entry \`[data-status]\`; meter step \`[data-filled]\`.

**Custom properties:** \`--kit-comp-event-calendar-*\`.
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
