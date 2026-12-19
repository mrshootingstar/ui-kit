import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { iconPath, iconViewBox } from '../../icons';
import { DayMarks, type DayMarkStatus } from './DayMarks';
import { MonthGrid, type MonthGridProps } from './MonthGrid';

const docs = `
A month view that shows the caller's content in each day cell, not a day picker: people select a day to see its items in a list beside or below the grid. Built on React Aria \`Calendar\` and the family's one month view.

\`renderDay(day)\` returns the cell content (short bars, a "+N more" line); keep it non-interactive, since the cell is the control. \`describeDay(day)\` is what a screen reader hears beyond the date, such as a summary of the day's items: it fills the polite note line under the grid for the focused day. \`preview(day)\` is optional, supplementary content shown beside a cell while a pointer hovers it on devices that hover; the same information must be reachable by focus and selection, and Escape hides it.

**Not colour alone:** the selected day has a tonal fill and a bar along its foot; today has a thick outline; days outside the month sit on a lower surface.

**Header:** \`header="none"\` drops the month heading and paging buttons for a page whose own header names and pages the month (\`month\`, \`onMonthChange\`); the grid keeps its name and Page Up/Down still page. Root hook \`[data-header]\`.

**Day marks:** \`DayMarks\` is a ready cell content for \`renderDay\`: \`items\` (\`{ text, icon?, status?, repeats?, projected? }\`, status \`neutral\` | \`draft\` | \`success\` | \`warning\` | \`error\`), \`max\` (3) and \`more(hidden)\` ("+N"). Each status has its own glyph shape (ring, half-filled ring, dot, triangle, square) beside its colour. In a month grid narrower than 36rem (a phone, or large text) the marks collapse to a row of glyphs and the count. \`repeats\` draws a repeat glyph after the text; \`projected\` (a planned occurrence, not yet real) draws a dashed outline in place of the status glyph, in lower emphasis, and collapses to a thin ring. Say "repeats" and "planned" in \`describeDay\`. Classes \`kit-day-marks*\`, hooks \`[data-status]\`, \`[data-projected]\`, tokens \`--kit-comp-month-grid-marks-*\`.

**Props:** \`aria-label\` or \`aria-labelledby\`, \`month\` / \`defaultMonth\` (\`YYYY-MM\`), \`onMonthChange(month)\`, \`selected\` / \`defaultSelected\` (ISO day), \`onSelect(day)\`, \`renderDay\`, \`describeDay\`, \`preview\`, \`today\`, \`firstDayOfWeek\`, \`minValue\`, \`maxValue\`, \`isDisabled\`, \`previousLabel\`, \`nextLabel\`, \`locale\` (a BCP 47 tag such as \`fr-FR\`: month and day names, first day of the week, date order and 12- or 24-hour time; inherited from the page when left out, and a change re-renders), \`className\`, \`ref\`.

**Classes:** \`kit-month-grid\` (with \`kit-calendar\` and its parts), \`kit-month-grid__frame\`, \`kit-month-grid__items\`, \`kit-month-grid__preview\`.

**State hooks:** root \`[data-preview-hidden]\`; cell and date hooks as in Calendar.

**Custom properties:** \`--kit-comp-month-grid-cell-min-height\`, \`-cell-padding\`, \`-cell-container\`, \`-outside-container\`, \`-selected-container\`, \`-selected-label\`, \`-selected-indicator\`, \`-selected-indicator-width\`, \`-today-outline\`, \`-today-outline-width\`, \`-today-container\`, \`-today-label\` (today's fill and ink, the plain cell by default; a selected today keeps the selected fill; day marks on today take the today ink), \`-items-gap\`, \`-items-font\`, \`-items-size\`, \`-items-line-height\`, \`-items-tracking\`, \`-preview-container\`, \`-preview-label\`, \`-preview-elevation\`, \`-preview-padding\`, \`-preview-max-width\` (all \`--kit-comp-month-grid-…\`), and the \`--kit-comp-calendar-*\` properties of the shared month view.
`;

type Item = { time: string; label: string };
const items: Record<string, Item[]> = {
  '2026-11-03': [{ time: '09:00', label: 'Review' }],
  '2026-11-12': [
    { time: '10:00', label: 'Planning' },
    { time: '14:30', label: 'Workshop' },
    { time: '16:00', label: 'Check-in' },
    { time: '18:00', label: 'Wrap-up' },
  ],
  '2026-11-25': [
    { time: '08:30', label: 'Standup' },
    { time: '23:00', label: 'Night shift' },
  ],
  '2026-11-26': [{ time: '…', label: 'Night shift' }],
};

const shown = 3;

function Bars({ day }: { day: string }) {
  const list = items[day] ?? [];
  return (
    <>
      {list.slice(0, shown).map((item) => (
        <span key={item.label + item.time} className="kit-showcase__text">
          {item.time} {item.label}
        </span>
      ))}
      {list.length > shown && <span className="kit-showcase__text">+{list.length - shown} more</span>}
    </>
  );
}

const describeDay = (day: string) => {
  const list = items[day];
  return list ? `${list.length} ${list.length === 1 ? 'item' : 'items'}: ${list.map((item) => item.label).join(', ')}` : null;
};

const meta = {
  title: 'Components/MonthGrid',
  component: MonthGrid,
  tags: ['autodocs'],
  args: {
    'aria-label': 'Schedule',
    defaultMonth: '2026-11',
    today: '2026-11-20',
    renderDay: (day: string) => <Bars day={day} />,
    describeDay,
    onSelect: fn(),
  },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<MonthGridProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /November 12, 2026/ }));
    await expect(args.onSelect).toHaveBeenCalledWith('2026-11-12');
  },
};

export const Selected: Story = { args: { defaultSelected: '2026-11-25' } };

export const WithPreview: Story = {
  args: { preview: (day: string) => (items[day] ? describeDay(day) : null) },
};

export const WeekStartsMonday: Story = { args: { firstDayOfWeek: 'mon' } };

function ListDetail() {
  const [month, setMonth] = useState('2026-11');
  const [day, setDay] = useState('2026-11-12');
  return (
    <div className="kit-showcase__stack">
      <MonthGrid aria-label="Schedule" month={month} onMonthChange={setMonth} selected={day} onSelect={setDay} today="2026-11-20" renderDay={(each) => <Bars day={each} />} describeDay={describeDay} />
      <p className="kit-showcase__text">
        {month}: {day}, {describeDay(day) ?? 'no items'}
      </p>
    </div>
  );
}

/** Controlled month and selection, with the chosen day's items listed below. */
export const Controlled: Story = { render: () => <ListDetail /> };

export const Disabled: Story = { args: { isDisabled: true } };

const statuses: DayMarkStatus[] = ['success', 'warning', 'error', 'neutral', 'draft'];
const mail = (
  <svg viewBox={iconViewBox} fill="currentColor" aria-hidden="true">
    <path d={iconPath('mail')} />
  </svg>
);

export const WithDayMarks: Story = {
  args: {
    renderDay: (day: string) => {
      const list = items[day];
      return list ? <DayMarks items={list.map((item, index) => ({ text: item.time, icon: index === 0 ? mail : undefined, status: statuses[(index + Number(day.slice(-2))) % statuses.length] }))} max={3} /> : <></>;
    },
  },
};

/** Recurring items carry a repeat glyph; later occurrences that are only planned are dashed and have no status glyph. */
export const WithRepeatsAndProjected: Story = {
  args: {
    renderDay: (day: string) => {
      const list = items[day];
      const later = Number(day.slice(-2)) > 20;
      return list ? <DayMarks items={list.map((item, index) => ({ text: item.time, status: later ? undefined : statuses[index % 3], repeats: index === 0, projected: later }))} max={3} /> : <></>;
    },
  },
};

/** Today on a strong fill, set by a theme through the today tokens; the selected day keeps its own fill. */
export const TodayFilled: Story = {
  args: { defaultSelected: '2026-11-25' },
  decorators: [(Story) => <div className="kit-showcase__today-filled"><Story /></div>],
};

/** No heading or paging: the page's own header names and pages the month. */
export const WithoutHeader: Story = { args: { header: 'none' } };
