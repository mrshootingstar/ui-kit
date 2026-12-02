import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { DataTable } from '../DataTable';
import { StackedMeter, type StackedMeterSegment } from './StackedMeter';

const docs = `
One horizontal bar split into 2 to 6 named parts of a whole, with an optional text line under it naming each part with its percent and count ("62% done 31 · 24% pending 12 · …"). Each part has a pattern as well as a colour (solid, diagonal hatch, dots, or outline only), so parts are never told apart by colour alone; the line shows a small key in the same pattern before each name. The kit works out the percents from the values, so the bar and the line always agree: whole percents that sum to 100 (largest remainder). A zero total shows an empty track and 0% for every part. Negative, NaN and infinite values count as 0. A part at 0% is left out of the bar but still named in the line. The bar has square corners from the bar shape token.

**Accessibility:** the bar is one image (\`role="img"\`) named by \`label\` and described by the text line through \`aria-describedby\`. With \`showLine\` off, a visually hidden copy of the line describes it instead, so assistive technology always hears every part.

**Props:** \`label\` (required; the bar's accessible name), \`segments\` (\`{ id, label, value, tone, pattern }[]\`, in the order shown), \`formatLine?(share)\` (one part's words; the kit joins parts with " · "; default \`"62% done 31"\`), \`showLine\` (default \`false\`), \`className\`, \`ref\`.

**Segments:** \`tone\`: \`success\` | \`warning\` | \`error\` | \`neutral\` (the status roles) or \`primary\` | \`secondary\` | \`tertiary\` (accents for parts that are not a status). \`pattern\`: \`solid\` | \`hatch\` | \`dots\` | \`outline\` (the border only). \`formatLine\` gets each segment with \`percent\` (a whole number), \`percentText\` and \`valueText\` (formatted for the locale), and \`value\` as counted.

**Classes:** \`kit-stacked-meter\`, \`kit-stacked-meter__bar\`, \`kit-stacked-meter__segment\`, \`kit-stacked-meter__line\`, \`kit-stacked-meter__key\`, \`kit-stacked-meter__description\` (the hidden copy).

**State hooks:** segment and key \`[data-tone]\` (\`success\` | \`warning\` | \`error\` | \`neutral\` | \`primary\` | \`secondary\` | \`tertiary\`), \`[data-pattern]\` (\`solid\` | \`hatch\` | \`dots\` | \`outline\`).

**Custom properties:** \`--kit-comp-stacked-meter-height\`, \`--kit-comp-stacked-meter-min-width\` (so it keeps a width in an auto-sized table cell), \`--kit-comp-stacked-meter-gap\` (between parts), \`--kit-comp-stacked-meter-shape\` (the bar shape), \`--kit-comp-stacked-meter-track\`, \`--kit-comp-stacked-meter-outline-width\`, \`--kit-comp-stacked-meter-hatch-width\`, \`--kit-comp-stacked-meter-dot-size\`, \`--kit-comp-stacked-meter-dot-spacing\`, \`--kit-comp-stacked-meter-success\`, \`--kit-comp-stacked-meter-warning\`, \`--kit-comp-stacked-meter-error\`, \`--kit-comp-stacked-meter-neutral\`, \`--kit-comp-stacked-meter-primary\`, \`--kit-comp-stacked-meter-secondary\`, \`--kit-comp-stacked-meter-tertiary\`, \`--kit-comp-stacked-meter-line-gap\`, \`--kit-comp-stacked-meter-line-label\`, \`--kit-comp-stacked-meter-line-*\` (type), \`--kit-comp-stacked-meter-key-size\`, \`--kit-comp-stacked-meter-key-gap\`.
`;

const segments: StackedMeterSegment[] = [
  { id: 'done', label: 'done', value: 31, tone: 'success', pattern: 'solid' },
  { id: 'pending', label: 'pending', value: 12, tone: 'warning', pattern: 'hatch' },
  { id: 'excluded', label: 'excluded', value: 4, tone: 'neutral', pattern: 'dots' },
  { id: 'missing', label: 'missing', value: 3, tone: 'error', pattern: 'outline' },
];

const meta = {
  title: 'Components/StackedMeter',
  component: StackedMeter,
  tags: ['autodocs'],
  args: { label: 'Coverage of item 41', segments, showLine: true },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<typeof StackedMeter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Four status parts, each with its own pattern, and the text line under the bar. */
export const WithLine: Story = {
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('img', { name: 'Coverage of item 41' });
    await expect(bar).toHaveAccessibleDescription('62% done 31 · 24% pending 12 · 8% excluded 4 · 6% missing 3');
  },
};

/** The bar alone; a hidden copy of the line still describes it. */
export const WithoutLine: Story = {
  args: { showLine: false },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('img', { name: 'Coverage of item 41' });
    await expect(bar).toHaveAccessibleDescription('62% done 31 · 24% pending 12 · 8% excluded 4 · 6% missing 3');
  },
};

/** The accent tones, for parts that are not a status. */
export const Accents: Story = {
  args: {
    label: 'Share by kind',
    segments: [
      { id: 'a', label: 'first kind', value: 5, tone: 'primary', pattern: 'solid' },
      { id: 'b', label: 'second kind', value: 3, tone: 'secondary', pattern: 'hatch' },
      { id: 'c', label: 'third kind', value: 2, tone: 'tertiary', pattern: 'dots' },
    ],
  },
};

/** The caller's own words for each part, here count first. */
export const CustomLine: Story = {
  args: { formatLine: (share) => `${share.label}: ${share.valueText} (${share.percentText})` },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText(/^done: 31 \(62%\)/)).toBeInTheDocument();
  },
};

/** A zero total: an empty track, and 0% for every part. */
export const Empty: Story = {
  args: { label: 'Coverage of an empty set', segments: segments.map((segment) => ({ ...segment, value: 0 })) },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.kit-stacked-meter__segment')).toHaveLength(0);
  },
};

/** Three meters stacked in a 180px rail: the line wraps, also at 200% text. */
export const InARail: Story = {
  decorators: [(Story) => <div className="kit-showcase__stack" style={{ inlineSize: '180px' }}><Story /></div>],
  render: (args) => (
    <>
      <StackedMeter {...args} label="Coverage of the item" />
      <StackedMeter {...args} label="Coverage of the group" segments={segments.map((segment) => ({ ...segment, value: segment.value * 7 + 3 }))} />
      <StackedMeter {...args} label="Coverage of the whole set" segments={segments.map((segment) => ({ ...segment, value: segment.value * 41 + 17 }))} />
    </>
  ),
};

type Coverage = { id: string; title: string; done: number; pending: number };

const records: Coverage[] = [
  { id: 'r1', title: 'Sample entry', done: 18, pending: 2 },
  { id: 'r2', title: 'Example item', done: 7, pending: 9 },
  { id: 'r3', title: 'Placeholder record', done: 0, pending: 4 },
];

/** One meter per row in a table cell. */
export const InATableCell: Story = {
  render: () => (
    <DataTable
      caption="Records"
      rows={records}
      getRowId={(row) => row.id}
      columns={[
        { key: 'title', header: 'Title' },
        {
          key: 'coverage',
          header: 'Coverage',
          render: (row: Coverage) => (
            <StackedMeter
              label={`Coverage of ${row.title}`}
              segments={[
                { id: 'done', label: 'done', value: row.done, tone: 'success', pattern: 'solid' },
                { id: 'pending', label: 'pending', value: row.pending, tone: 'warning', pattern: 'hatch' },
              ]}
            />
          ),
        },
      ]}
    />
  ),
};
