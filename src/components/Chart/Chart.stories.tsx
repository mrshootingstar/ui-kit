import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart, LineChart, type ChartProps, type ChartSeries } from './Chart';

const docs = `
\`LineChart\` and \`BarChart\` show 1 to 3 series over days (\`Date\`) or numbers. They render complete markup without script, so they work on pages that run none.

**Look:** the axes and the readout are HTML, so they grow with the text. The lines are a stretched SVG whose strokes keep their 2px width. Bars start at zero, with a 2px gap between them and a rounded data end. A line's value axis spans its readings; both round to nice ticks. The series take \`--kit-comp-chart-series-1\` to \`-3\` (primary, tertiary, secondary by default). After the first, each series adds a dash (lines) or a hatch or dot pattern (bars), plus a marker shape (rounded square, diamond, triangle), so no series relies on colour. Two or more series get a legend. X labels fall on the readings' own x values; each gets the room to its neighbours and wraps within it, so two never overlap. A chart under 30rem wide (a phone, or large text) keeps every other x label (never dropping the last or the one before it, so shown labels stay two apart); under 20rem only the first and last. Whole-number readings get whole-number ticks.

**Missing and zero:** a reading of \`y: null\` keeps its place on the x axis but draws nothing: a line breaks there and a bar is absent, while a 0 bar is a tick on the baseline. A reading with no neighbour shows as a lone marker. To span a whole range, give its x values with \`y: null\`. The bar axis is linear and uncapped.

**Callout:** with one series, the highest bar is labelled with its value and x (none when it is 0), and a line's last reading with its value, beside its end dot on the side away from the line coming into it (below a falling line, with room kept under its last reading, and above a rising one). The label reads away from the nearer edge of the plot and wraps within the room on that side, so it never leaves the plot. Each line ends in a dot at its last reading. The value axis keeps room above the highest reading for it.

**Readout:** a row reserved above the plot shows the latest reading. Hovering a column shows that column's values instead, with a crosshair and markers, so the hovered words never cover anything.

**Accessibility:** the figure is named by its caption (\`label\`). The plot is hidden from assistive technology; its values are a table, with \`xLabel\` and the series labels as headers, behind a native toggle that swaps the plot for the table (\`tableLabel\`, then \`chartLabel\` to go back). Rows are one per x value, as a CSV export of the same series would be; a missing reading reads \`missingLabel\`. The table scrolls inside its own focusable region.

**Compact:** \`compact\` puts the toggle at the end of the caption row (an invisible copy of its words, \`__toggle-room\`, keeps room for it) and gives the readout one line, cut with an ellipsis when longer, so the plot starts about 50px higher on a phone. Hook \`kit-chart[data-compact]\`.

**Loading:** \`loading\` (words such as "Loading followers") keeps the caption, marks the figure \`aria-busy\`, announces the words as a status, and holds the plot's place (readout, plot, axis, the toggle's row) with a pulsing placeholder that holds still under reduced motion, so nothing shifts when the data arrives. Hook \`[data-loading]\`; tokens \`--kit-comp-placeholder-{container,shape,period}\`.

**Props:** \`label\`, \`compact?\`, \`loading?\`, \`subtitle?\` (a line under the caption that describes the figure), \`headingLevel?\` (2 to 6: the caption's label becomes that heading), \`series\` (\`{ label, points: { x: Date | number, y: number | null }[] }[]\`, 1 to 3; more throw), \`formatX(x)\`, \`formatY(y)\`, \`xLabel\`, \`yLabel?\`, \`emptyLabel\` (shown in place of the plot when there are no readings), \`tableLabel\`, \`chartLabel\`, \`missingLabel?\`, \`className\`, \`ref\`.

**Classes:** \`kit-chart\`, \`__caption\`, \`__label\`, \`__subtitle\`, \`__legend\`, \`__legend-item\`, \`__key\`, \`__y-label\`, \`__frame\`, \`__y-axis\`, \`__x-axis\`, \`__tick\`, \`__plot\`, \`__grid\`, \`__lines\`, \`__line\`, \`__slot\`, \`__crosshair\`, \`__marker\`, \`__bar\`, \`__readout\`, \`__readout-x\`, \`__readout-value\`, \`__empty\`, \`__data\`, \`__toggle\`, \`__toggle-table\`, \`__toggle-chart\`, \`__callout\`, \`__table-scroll\`, \`__table\`, \`__table-caption\`.

**State hooks:** \`kit-chart[data-kind]\` (\`line\` | \`bar\`); \`[data-series]\` (\`1\` | \`2\` | \`3\`) on lines, markers, bars and keys; \`__grid[data-baseline]\` (the zero line); \`__bar[data-negative]\`, \`__bar[data-zero]\`; \`__marker[data-alone]\`, \`__marker[data-end]\`; \`__callout[data-align]\` (\`start\` | \`end\`); \`__slot[data-last]\`; \`__tick[data-edge]\` (\`start\` | \`end\`), \`__tick[data-minor]\` and \`__tick[data-before-end]\` (hidden when narrow).

**Custom properties:** \`--kit-comp-chart-gap\`, \`-label\` and \`-label-*\` (type), \`-caption-gap\`, \`-subtitle\` and \`-subtitle-*\`, \`-axis-label\` and \`-axis-*\`, \`-axis-gap\`, \`-readout-label\` and \`-readout-*\`, \`-plot-height\`, \`-grid\`, \`-grid-width\`, \`-baseline\`, \`-baseline-width\`, \`-crosshair\`, \`-series-1\` to \`-3\`, \`-line-width\`, \`-marker-size\`, \`-marker-shape\`, \`-marker-sharp-shape\`, \`-marker-ring\`, \`-marker-ring-width\`, \`-bar-gap\`, \`-bar-shape\`, \`-bar-base-shape\`, \`-hatch-width\`, \`-dot-size\`, \`-dot-spacing\`, \`-key-size\`, \`-key-gap\`, \`-legend-gap\`, \`-legend-label\` and \`-legend-*\`, \`-toggle-label\` and \`-toggle-*\`, \`-table-label\`, \`-table-*\` (type), \`-table-header\`, \`-table-rule\`, \`-table-cell-padding-block\`, \`-table-cell-padding-inline\`, \`-empty-label\`, \`-zero-tick\`, \`-callout-gap\`; all prefixed \`--kit-comp-chart\`.
`;

const day = (offset: number) => new Date(Date.UTC(2026, 10, 1 + offset));
const days = (count: number, value: (index: number) => number | null) => Array.from({ length: count }, (_, index) => ({ x: day(index), y: value(index) }));
const wave = (index: number, base: number, swing: number) => Math.round(base + swing * Math.sin(index / 3) + (index * 7) % 11);

const followers: ChartSeries[] = [{ label: 'Followers', points: days(30, (index) => 1200 + index * 14 + ((index * 37) % 23)) }];
const reach30: ChartSeries[] = [{ label: 'Reach', points: days(30, (index) => wave(index, 420, 160)) }];
const reach90: ChartSeries[] = [{ label: 'Reach', points: days(90, (index) => wave(index, 420, 160)) }];
const three: ChartSeries[] = [
  { label: 'Account A', points: days(14, (index) => wave(index, 300, 80)) },
  { label: 'Account B', points: days(14, (index) => wave(index + 4, 220, 60)) },
  { label: 'Account C', points: days(14, (index) => wave(index + 8, 140, 50)) },
];

const short = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const number = new Intl.NumberFormat('en-GB');
const shared: Omit<ChartProps, 'label' | 'series'> = {
  formatX: (x) => (x instanceof Date ? short.format(x) : String(x)),
  formatY: (y) => number.format(y),
  xLabel: 'Day',
  emptyLabel: 'No readings yet',
  tableLabel: 'Show as table',
  chartLabel: 'Show as chart',
};

const meta = {
  title: 'Components/Chart',
  component: LineChart,
  tags: ['autodocs'],
  args: { ...shared, label: 'Followers', series: followers },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof LineChart>;

export default meta;
type Story = StoryObj<typeof meta>;

const gappy = (index: number) => (index % 9 === 4 || index === 12 ? null : index % 7 === 3 ? 0 : wave(index, 40, 20));
const gaps: ChartSeries[] = [{ label: 'Reach', points: days(21, gappy) }];
const single: ChartSeries[] = [{ label: 'Followers', points: days(14, (index) => (index === 13 ? 1204 : null)) }];

export const Line: Story = {};
export const LineWithGaps: Story = { args: { label: 'Reach', series: gaps, missingLabel: 'No data' } };
export const SingleReading: Story = { args: { label: 'Followers, first reading', series: single, missingLabel: 'No data' } };
export const BarsWithGaps: Story = { render: (args) => <BarChart {...args} label="Reach, with gaps and zeros" series={gaps} missingLabel="No data" /> };
export const LineThreeSeries: Story = { args: { label: 'Reach by account', series: three, yLabel: 'Reach, people' } };
export const Bars30Days: Story = { render: (args) => <BarChart {...args} label="Reach, last 30 days" series={reach30} /> };
export const Bars90Days: Story = { render: (args) => <BarChart {...args} label="Reach, last 90 days" series={reach90} /> };
export const BarsThreeSeries: Story = { render: (args) => <BarChart {...args} label="Reach by account" series={three} /> };
const long = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const peakLate: ChartSeries[] = [{ label: 'Reach', points: days(37, (index) => (index === 29 ? 1574 : wave(index, 600, 200))) }];
const zeros: ChartSeries[] = [{ label: 'Posts', points: days(14, () => 0) }];

export const BarsLongLabels: Story = {
  render: (args) => (
    <BarChart {...args} label="Reach, last 5 weeks" subtitle="Daily, all accounts" headingLevel={3} series={peakLate} formatX={(x) => (x instanceof Date ? long.format(x) : String(x))} />
  ),
};
export const BarsAllZero: Story = { render: (args) => <BarChart {...args} label="Posts, last 2 weeks" series={zeros} /> };
const falling: ChartSeries[] = [{ label: 'Followers', points: days(14, (index) => 2900 - Math.round(index ** 2 * 3.5)) }];
export const LineFalling: Story = { args: { label: 'Followers, falling', series: falling } };
/** For a phone's first screen: the toggle in the caption row and a one-line readout. */
export const Compact: Story = { args: { label: 'Followers', subtitle: 'Last 30 days', compact: true } };
/** While the data loads: a placeholder of the loaded plot's size, the figure busy, its words a status. */
export const Loading: Story = { args: { loading: 'Loading followers' } };
export const BarsLoading: Story = { render: (args) => <BarChart {...args} label="Reach, last 30 days" series={reach30} loading="Loading reach" /> };
export const CompactThreeSeries: Story = { args: { label: 'Reach by account', subtitle: 'Last 30 days', compact: true, series: three } };
export const CompactLoading: Story = { args: { label: 'Followers', subtitle: 'Last 30 days', compact: true, loading: 'Loading followers' } };
const endings: [string, number[]][] = [
  ['Falling into the end', [3900, 3870, 3820, 3790, 3700, 3650, 3600, 3560, 3540, 3402]],
  ['Nearly flat', [2290, 2300, 2296, 2305, 2302, 2308, 2304, 2306, 2309, 2310]],
  ['Small values', [140, 132, 120, 118, 104, 99, 95, 92, 90, 88]],
  ['Gently rising', [1190, 1205, 1214, 1230, 1238, 1251, 1260, 1266, 1279, 1284]],
  ['Falling, near flat', [1520, 1516, 1514, 1511, 1509, 1508, 1506, 1503, 1502, 1500]],
  ['Rising steeply', [200, 260, 330, 410, 520, 640, 790, 960, 1150, 1400]],
  ['Zig-zag, rising last', Array.from({ length: 30 }, (_, index) => [2300, 2380, 2260, 2410, 2330, 2280, 2310][Math.max(0, index - 23)] ?? 2300 + ((index * 37) % 90))],
  ['Zig-zag, falling last', Array.from({ length: 30 }, (_, index) => [2300, 2220, 2340, 2190, 2270, 2320, 2290][Math.max(0, index - 23)] ?? 2300 - ((index * 37) % 90))],
  ['Sawtooth', Array.from({ length: 30 }, (_, index) => (index % 2 === 0 ? 1200 : 1500) + index * 3)],
];
/** End labels on lines of several shapes: each clear of the line, its dot and every gridline. */
export const LineEndings: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: '2rem' }}>
      {endings.map(([label, values]) => (
        <LineChart key={label} {...args} label={label} series={[{ label, points: days(values.length, (index) => values[index]!) }]} />
      ))}
    </div>
  ),
};
export const Empty: Story = { args: { label: 'Followers', series: [{ label: 'Followers', points: [] }] } };
