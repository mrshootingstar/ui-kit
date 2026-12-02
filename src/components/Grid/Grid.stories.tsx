import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Grid } from './Grid';

const docs = `
The 12-column page grid. \`Grid.Item\` spans 1 to 12 columns (12 by default) and items keep shared column edges from 760px of the grid's own width up. Narrower, and under any \`[data-comfort]\` ancestor, every item takes the full width in DOM order, so the reading order never changes. Layout places content; components keep their own look.

**Grid props:** \`children\`, \`className\`. **Grid.Item props:** \`span\` (1–12), \`children\`, \`className\`.

**Classes:** \`kit-grid\` (a size container named \`kit-grid\`), \`kit-grid__track\`, \`kit-grid__item\`.

**State hooks:** item \`[data-span]\`; any ancestor \`[data-comfort]\` stacks the grid.

**Custom properties:** \`--kit-comp-grid-column-gap\`, \`--kit-comp-grid-row-gap\`. The 760px stacking width is fixed: container queries cannot read custom properties.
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
