import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Calendar, RangeCalendar, type CalendarProps, type DayRange } from './Calendar';

const docs = `
An inline month calendar where people tap days (React Aria \`Calendar\` with multiple selection). Each tap reports its ISO day through \`onPick\`, and the caller decides what it means (toggle a day, widen a run of days) and updates \`value\`. \`RangeCalendar\` picks a start and an end day, both inclusive (React Aria \`RangeCalendar\`). Both share one month view with MonthGrid and the picker popovers.

Days, months and ranges are ISO strings (\`YYYY-MM-DD\`, \`{ start, end }\`); no React Aria date types reach the contract. Arrow keys move by day and week, Page Up and Page Down by month, Home and End to the week's ends, Enter or Space picks. Unavailable days stay visible and focusable; \`unavailableReason(day)\` and \`describeDay(day)\` fill a polite note line under the grid for the focused day, which a screen reader hears (a cell's accessible name cannot take a description).

**Not colour alone:** chosen days add a heavier figure and a bar under it to their fill; today has an outline; unavailable days are struck through; disabled days (outside \`minValue\`/\`maxValue\`) are faint with a dashed strike (unavailable days are struck solid), like the paging button with no month to go to, which loses its edge; strong bands a heavier figure; focus the kit focus ring.

**Narrow and large text:** in a calendar narrower than 20rem (as at 200% text in a phone column) the side padding and day gaps shrink to fixed hairlines and day figures shrink only as far as two digits need to fit a column; below 16rem the weekday row uses narrow names (one letter in English).

**Locale:** wrap the calendars in \`LocaleProvider\` (\`locale\`, a BCP 47 tag such as \`fr-FR\`) for their month and day names and first day of the week; the page's locale holds otherwise.

**Props (Calendar):** \`aria-label\` or \`aria-labelledby\` (one is required), \`value\` (ISO days), \`onPick(day)\`, \`bands\` (\`{ from, to, strong? }\`), \`minValue\`, \`maxValue\`, \`today\` (the platform's today when left out), \`unavailableReason\`, \`describeDay\`, \`firstDayOfWeek\` (\`sun\`…\`sat\`), \`isDisabled\`, \`isReadOnly\`, \`previousLabel\`, \`nextLabel\`, \`defaultFocusedDay\` (the ISO day it opens on while there is no value), \`className\`, \`ref\`. **RangeCalendar** takes \`value\`, \`defaultValue\`, \`onChange(range)\` in place of \`value\`, \`onPick\` and \`bands\`.

**Classes:** \`kit-calendar\`, \`kit-calendar__header\`, \`kit-calendar__heading\`, \`kit-calendar__paging\`, \`kit-calendar__previous\`, \`kit-calendar__next\`, \`kit-calendar__previous-mark\`, \`kit-calendar__next-mark\`, \`kit-calendar__grid\`, \`kit-calendar__weekdays\`, \`kit-calendar__weekday\`, \`kit-calendar__body\`, \`kit-calendar__cell\`, \`kit-calendar__date\`, \`kit-calendar__note\`.

**State hooks:** root \`[data-range]\` (RangeCalendar), \`[data-disabled]\`, \`[data-invalid]\`; cell \`[data-selected]\`, \`[data-selection-start]\`, \`[data-selection-end]\`, \`[data-anchor]\` (RangeCalendar: the start day while the end is still open), \`[data-unavailable]\`, \`[data-disabled]\`, \`[data-outside-month]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-focused]\`, \`[data-band]\` (\`weak\` | \`strong\`), \`[data-band-start]\`, \`[data-band-end]\`; date \`[data-today]\` (from \`today\`).

**Custom properties:** \`--kit-comp-calendar-container\`, \`-shape\`, \`-padding\`, \`-gap\`, \`-cell-gap\`, \`-heading\`, \`-heading-*\` (font, size, weight, line-height, tracking, width), \`-weekday\`, \`-weekday-*\`, \`-cell-shape\`, \`-cell-label\`, \`-cell-*\` (font, size, line-height, tracking, weight, weight-emphasis), \`-outside-label\`, \`-selected-container\`, \`-selected-label\`, \`-selected-indicator-width\`, \`-range-container\`, \`-range-label\`, \`-range-shape\` (inner days of the joined band), \`-anchor-outline\`, \`-anchor-outline-width\`, \`-anchor-outline-offset\`, \`-today-outline\`, \`-today-outline-width\`, \`-band-container\`, \`-band-label\`, \`-band-strong-container\`, \`-band-strong-label\`, \`-unavailable-label\`, \`-disabled\`, \`-note\`, \`-note-*\` (all \`--kit-comp-calendar-…\`). Day tiles are at least \`--kit-sys-target-min\` tall and \`--kit-sys-target-floor\` wide. Shared: \`--kit-sys-state-disabled-outline-style\`.
`;

const today = '2026-10-13';
const closed = (day: string) => (day === '2026-10-15' || day === '2026-10-16' ? 'Fully booked' : null);

const meta = {
  title: 'Components/Calendar',
  component: Calendar,
  tags: ['autodocs'],
  args: { 'aria-label': 'Days', today, onPick: fn() },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<CalendarProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A day picker where the caller toggles each tapped day. */
function Toggling(props: Partial<CalendarProps>) {
  const [days, setDays] = useState<string[]>(['2026-10-20', '2026-10-22']);
  return (
    <Calendar
      aria-label="Days"
      today={today}
      {...props}
      value={days}
      onPick={(day) => setDays((now) => (now.includes(day) ? now.filter((each) => each !== day) : [...now, day]))}
    />
  );
}

export const Default: Story = {
  render: () => <Toggling />,
  play: async ({ canvasElement }) => {
    const day = within(canvasElement).getByRole('button', { name: /October 21, 2026/ });
    await userEvent.click(day);
    await expect(day).toHaveAttribute('data-selected', 'true');
  },
};

export const Empty: Story = {};

export const Bands: Story = {
  args: {
    value: ['2026-10-24'],
    bands: [
      { from: '2026-10-05', to: '2026-10-09' },
      { from: '2026-10-26', to: '2026-10-30', strong: true },
    ],
  },
};

export const MinAndMax: Story = { args: { minValue: '2026-10-08', maxValue: '2026-10-28', value: ['2026-10-14'] } };

export const UnavailableWithReason: Story = {
  args: { unavailableReason: closed, describeDay: (day: string) => (day === today ? 'Opening day' : null) },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: /October 15, 2026/ })).toHaveAttribute('data-unavailable', 'true');
  },
};

export const WeekStartsMonday: Story = { args: { firstDayOfWeek: 'mon', value: ['2026-10-19'] } };

export const Disabled: Story = { args: { isDisabled: true, value: ['2026-10-20'] } };

export const ReadOnly: Story = { args: { isReadOnly: true, value: ['2026-10-20', '2026-10-21'] } };

function Range({ initial }: { initial?: DayRange }) {
  const [range, setRange] = useState<DayRange | null>(initial ?? null);
  return <RangeCalendar aria-label="Stay" today={today} value={range} onChange={setRange} minValue="2026-10-05" unavailableReason={closed} />;
}

/** RangeCalendar: the first tap sets the start, the second the end. */
export const RangeEmpty: Story = { render: () => <Range /> };

export const RangeChosen: Story = { render: () => <Range initial={{ start: '2026-10-19', end: '2026-10-23' }} /> };
