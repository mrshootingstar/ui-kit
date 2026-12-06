import type { Meta, StoryObj } from '@storybook/react-vite';
import { HeatGrid, type HeatGridCell } from './HeatGrid';

const docs = `
Values over two dimensions, such as weekday by hour, as a native table. It renders complete markup without script.

**Look:** every cell shows its value in words (\`label\`). Its fill is one of five steps of one hue, as reinforcement: \`none\` for zero, then four equal parts up to the largest value. A cell with no data (\`value: null\`) is \`empty\`: a lower surface tier with a dashed edge, apart from 0. A \`marked\` cell, such as a best time, adds a solid outline and bold words; for a rank, pass it as the cell's \`label\`. The steps mix primary into the top surface tier (15%, 40%, 90%, then primary), so a higher value stands further from the surface in light and dark, and each step pairs its fill with a label ink that reads at 4.5:1 or more in every preset, mode and contrast level. \`shortRows\` and \`shortColumns\` show short headers (\`Mo\`) in place of \`rows\` and \`columns\` (\`Monday\`), which assistive technology reads. With \`figures="marked"\` only marked cells show their words; the rest keep them for assistive technology and narrow to a swatch. A grid with more columns than rows turns in a container under 36rem, so its columns become rows (both forms are in the markup; CSS shows one). A grid wider than its column scrolls inside its own region, never the page. With \`emptyRunLabel\`, a run of two or more rows with no data folds into one row whose words span the whole row, so they never widen the header column. The legend names each step's range in \`formatValue\` words, and lists \`missingLabel\` when any cell has no data. Cells are not focus stops.

**Accessibility:** the figure, the scroll region and the table are named by the caption (\`label\`). The table has row and column headers and is described by the legend. The scroll region is focusable, so a keyboard can scroll it.

**Props:** \`label\`, \`subtitle?\`, \`headingLevel?\` (2 to 6), \`figures?\` (\`all\` | \`marked\`), \`shortRows?\`, \`shortColumns?\`, \`loading?\` (words such as "Loading activity": the grid is busy, its words a status, its headers stay and its cells pulse as placeholders, still under reduced motion, its legend keeps its room unseen), \`columnLabelEvery?\` (show every nth column header in the wide form, such as 3; the rest keep their words for assistive technology), \`rows\` and \`columns\` (header words), \`cells\` (one array per row of \`{ value: number | null, label }\`), \`formatValue(value)\`, \`legendLabel\`, \`missingLabel?\`, \`emptyRunLabel?(from, to)\`, \`className\`, \`ref\`. A cell is \`{ value: number | null, label, marked? }\`.

**Classes:** \`kit-heat-grid\`, \`__caption\`, \`__label\`, \`__subtitle\`, \`__fold\`, \`__scroll\`, \`__table\`, \`__header\`, \`__cell\`, \`__legend\`, \`__legend-label\`, \`__keys\`, \`__key-item\`, \`__key\`.

**State hooks:** \`__cell[data-step]\` and \`__key[data-step]\` (\`empty\` | \`none\` | \`1\` | \`2\` | \`3\` | \`4\`); \`__cell[data-marked]\`; \`__fold[data-step="empty"]\` (a folded run's row header, spanning the row); \`kit-heat-grid[data-figures]\`; \`__table[data-form]\` (\`wide\` | \`turned\`); \`kit-heat-grid[data-turns]\`.

**Custom properties:** \`--kit-comp-heat-grid-gap\`, \`-label\` and \`-label-*\` (type), \`-caption-gap\`, \`-subtitle\` and \`-subtitle-*\`, \`-swatch-size\`, \`-header-label\` and \`-header-*\`, \`-cell-*\` (type), \`-cell-min-size\`, \`-cell-gap\`, \`-cell-shape\`, \`-step-none\`, \`-step-empty\` and \`-step-1\` to \`-4\` with their \`-label\` inks, \`-step-empty-edge\`, \`-marked-edge\`, \`-marked-ring\`, \`-marked-weight\`, \`-key-size\`, \`-key-gap\`, \`-legend-gap\`, \`-legend-label\` and \`-legend-*\`; all prefixed \`--kit-comp-heat-grid\`.
`;

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));
const cells: HeatGridCell[][] = weekdays.map((_, row) =>
  hours.map((__, hour) => {
    if (hour < 6) return { value: null, label: '–' };
    const value = Math.round(Math.max(0, 40 * Math.sin(((hour - 6) / 18) * Math.PI) + ((row * 7 + hour * 3) % 13) - (row > 4 ? 8 : 0)));
    return { value, label: String(value), marked: row === 2 && hour === 14 };
  }),
);

const meta = {
  title: 'Components/HeatGrid',
  component: HeatGrid,
  tags: ['autodocs'],
  args: {
    label: 'Average engagement by weekday and hour',
    rows: weekdays,
    columns: hours,
    cells,
    formatValue: (value: number) => String(Math.round(value)),
    legendLabel: 'Average engagement',
    missingLabel: 'No data',
  },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof HeatGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WeekByHour: Story = {};
/** While the data loads: the headers stay, the cells pulse, the legend keeps its room unseen. */
export const Loading: Story = { args: { loading: 'Loading activity' } };
export const EveryThirdHour: Story = { args: { columnLabelEvery: 3 } };
export const FoldedNight: Story = { args: { emptyRunLabel: (from: string, to: string) => `${from}–${to}, no data` } };
export const Narrow: Story = {
  decorators: [(Story) => <div style={{ inlineSize: '22rem' }}><Story /></div>],
  args: { emptyRunLabel: (from: string, to: string) => `${from}–${to}, no data` },
};
const fullDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Short weekday headers named in full, figures on the marked cell only, and a long fold label: fits a phone at 200% text. */
export const NarrowCompact: Story = {
  decorators: [(Story) => <div style={{ maxInlineSize: '20rem' }}><Story /></div>],
  args: {
    subtitle: 'Last 4 weeks',
    headingLevel: 3,
    figures: 'marked',
    rows: fullDays,
    shortRows: fullDays.map((day) => day.slice(0, 2)),
    emptyRunLabel: (from: string, to: string) => `${from} – ${to}: no posts`,
  },
};
export const Small: Story = {
  args: {
    label: 'Average engagement by weekday and part of day',
    rows: weekdays.slice(0, 5),
    columns: ['Morning', 'Afternoon', 'Evening'],
    cells: weekdays.slice(0, 5).map((_, row) => [12 + row, 30 - row * 2, row === 2 ? 0 : 18].map((value) => ({ value, label: String(value) }))),
  },
};
