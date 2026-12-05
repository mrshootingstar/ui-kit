import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Grid } from './Grid';

const docs = `
The page grid, by Material's window classes measured on the grid's own width: 4 columns when compact, 8 from 34.5rem (medium; 552px at default text) and 12 from 47.5rem (expanded; 760px). The widths are in rem, so larger text (such as 200%) collapses the columns as a narrower window would. \`Grid.Item\` takes \`span\` (1–12, wide), \`spanMedium\` (1–8) and \`spanCompact\` (1–4); each defaults to the full width, so items stack until told otherwise and the reading order never changes. \`rowSpan\` (wide) and \`rowSpanMedium\` (medium) take 1–6 rows, so a tall tile can sit beside stacked tiles in one grid; a compact grid gives each item one row. Items never move out of DOM order to fill a gap. Under any \`[data-comfort]\` ancestor every item takes the full width and one row, in DOM order. \`as="ul"\` or \`as="ol"\` makes the grid a list for assistive technology, with each item a list item. Layout places content; components keep their own look.

**Grid props:** \`children\`, \`as\` (\`div\`, \`ul\`, \`ol\`), \`className\`. **Grid.Item props:** \`span\`, \`spanMedium\`, \`spanCompact\`, \`rowSpan\`, \`rowSpanMedium\`, \`children\`, \`className\`; in a list grid its \`ref\` is the \`kit-grid__content\` box filling the list item.

**Classes:** \`kit-grid\` (a size container named \`kit-grid\`), \`kit-grid__track\` (the list in a list grid), \`kit-grid__item\`, \`kit-grid__content\`.

**State hooks:** item \`[data-span]\`, \`[data-span-medium]\`, \`[data-span-compact]\`, and \`[data-row-span]\`, \`[data-row-span-medium]\` above one row; any ancestor \`[data-comfort]\` stacks the grid.

**Custom properties:** \`--kit-comp-grid-column-gap\`, \`--kit-comp-grid-row-gap\`. The 34.5rem and 47.5rem widths are fixed: container queries cannot read custom properties.
`;

function Cell({ children }: { children: string }) {
  return <div className="kit-showcase__cell">{children}</div>;
}

const meta = {
  title: 'Layout/Grid',
  component: Grid,
  tags: ['autodocs'],
  args: { children: null },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Spans: Story = {
  render: () => (
    <Grid>
      <Grid.Item span={8}>
        <Cell>span 8</Cell>
      </Grid.Item>
      <Grid.Item span={4}>
        <Cell>span 4</Cell>
      </Grid.Item>
      <Grid.Item span={4}>
        <Cell>span 4</Cell>
      </Grid.Item>
      <Grid.Item span={4}>
        <Cell>span 4</Cell>
      </Grid.Item>
      <Grid.Item span={4}>
        <Cell>span 4</Cell>
      </Grid.Item>
      <Grid.Item>
        <Cell>span 12</Cell>
      </Grid.Item>
    </Grid>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('span 8').parentElement).toHaveAttribute('data-span', '8');
  },
};

export const RowSpans: Story = {
  render: () => (
    <Grid>
      <Grid.Item span={4} spanMedium={8} rowSpan={2}>
        <Cell>lead: span 4, 2 rows</Cell>
      </Grid.Item>
      <Grid.Item span={5} spanMedium={4} spanCompact={2}>
        <Cell>span 5</Cell>
      </Grid.Item>
      <Grid.Item span={3} spanMedium={4} spanCompact={2} rowSpan={2} rowSpanMedium={2}>
        <Cell>tall: span 3, 2 rows</Cell>
      </Grid.Item>
      <Grid.Item span={5} spanMedium={4} spanCompact={2}>
        <Cell>span 5</Cell>
      </Grid.Item>
    </Grid>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('lead: span 4, 2 rows').parentElement).toHaveAttribute('data-row-span', '2');
  },
};

export const Comfort: Story = {
  render: () => (
    <div data-comfort="">
      <Grid>
        <Grid.Item span={6}>
          <Cell>first, full width under comfort</Cell>
        </Grid.Item>
        <Grid.Item span={6}>
          <Cell>second, below the first</Cell>
        </Grid.Item>
      </Grid>
    </div>
  ),
};

export const ListByWindowClass: Story = {
  render: () => (
    <Grid as="ol">
      {['Step one', 'Step two', 'Step three'].map((step) => (
        <Grid.Item key={step} span={4} spanMedium={4} spanCompact={4}>
          <Cell>{step}</Cell>
        </Grid.Item>
      ))}
      <Grid.Item span={8} spanMedium={8}>
        <Cell>span 8, then 8, then 4</Cell>
      </Grid.Item>
    </Grid>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('list').tagName).toBe('OL');
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
  },
};
