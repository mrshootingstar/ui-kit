import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Grid } from './Grid';

const docs = `
The page grid, by Material's window classes measured on the grid's own width: 4 columns when compact, 8 from 34.5rem (medium; 552px at default text) and 12 from 47.5rem (expanded; 760px). The widths are in rem, so larger text (such as 200%) collapses the columns as a narrower window would. \`Grid.Item\` takes \`span\` (1–12, wide), \`spanMedium\` (1–8) and \`spanCompact\` (1–4); each defaults to the full width, so items stack until told otherwise and the reading order never changes. \`rowSpan\` (wide) and \`rowSpanMedium\` (medium) take 1–6 rows, so a tall tile can sit beside stacked tiles in one grid; a compact grid gives each item one row. Items never move out of DOM order to fill a gap. Under any \`[data-comfort]\` ancestor every item takes the full width and one row, in DOM order. \`as="ul"\` or \`as="ol"\` makes the grid a list for assistive technology, with each item a list item. Layout places content; components keep their own look.

**Twelve or more columns (opt-in):** \`columns="12"\` gives 12 columns at every window class, so a span means the same edge at every width; \`columns={{ medium: 16, expanded: 16 }}\` gives 16 on wider windows (a compact window always takes 12, never fewer). Such a grid draws its own margins and gutters per class (tokens below), so its classes are Material's window widths themselves: compact, medium from 37.5rem (600px) and expanded from 52.5rem (840px). \`span\`, \`spanMedium\` and \`spanCompact\` then count the grid's columns (twelfths on a 12-column grid) and each defaults to the full width; \`spans={{ compact, medium, expanded }}\` takes 1–12 at every class (such as \`{ compact: 6, medium: 4, expanded: 4 }\`) and wins over them. Narrower than 20rem (320px at default text; a phone at 200% text) and under comfort the items stack in DOM order rather than the grid dropping below 12 columns. On a default grid, a \`spans\` value past the class's columns takes the full width.

**Minimum viewport per column count**, at default text with the default tokens: 12 columns from 320px (compact: 16px margins, 8px gutters, columns about 17px, so a 24px target spans at least 2 columns); 12 columns at 600px (medium: 24px margins, 16px gutters, about 31px); 16 columns from 600px (medium, about 20px) or 840px (expanded: 24px margins and gutters, about 27px). Larger text scales these widths with it.

**Subgrid (opt-in):** \`Grid.Item subgrid\` makes the item a grid on the parent's own column lines over its span (\`grid-template-columns: subgrid\`), the column gap inherited, so \`Grid.Item\`s inside it sit on the page grid's edges; a nested span past the item's own span takes its full width. Under comfort or a stacked grid the parent has one column, so its children stack in DOM order. \`PageSection subgrid\` does the same for a section. Needs Safari 16 or Chrome 117.

**Grid props:** \`children\`, \`as\` (\`div\`, \`ul\`, \`ol\`), \`columns\` (\`'12'\` or \`{ compact?: 12, medium?: 12 | 16, expanded?: 12 | 16 }\`), \`className\`. **Grid.Item props:** \`span\`, \`spanMedium\`, \`spanCompact\`, \`spans\`, \`rowSpan\`, \`rowSpanMedium\`, \`subgrid\`, \`children\`, \`className\`; in a list grid its \`ref\` is the \`kit-grid__content\` box filling the list item.

**Classes:** \`kit-grid\` (a size container named \`kit-grid\`), \`kit-grid__track\` (the list in a list grid), \`kit-grid__item\`, \`kit-grid__content\`.

**State hooks:** item \`[data-span]\`, \`[data-span-medium]\`, \`[data-span-compact]\`, and \`[data-row-span]\`, \`[data-row-span-medium]\` above one row; \`[data-columns]\` on the root and items of a grid with \`columns\`; \`[data-subgrid]\` on a subgrid item; any ancestor \`[data-comfort]\` stacks the grid.

**Custom properties:** \`--kit-comp-grid-column-gap\`, \`--kit-comp-grid-row-gap\`; with \`columns\`, \`--kit-comp-grid-gutter-{compact,medium,expanded}\` (8, 16 and 24px) and \`--kit-comp-grid-margin-{compact,medium,expanded}\` (16, 24 and 24px; set them to 0 when the shell draws the margins). The 20rem, 34.5rem, 37.5rem, 47.5rem and 52.5rem widths are fixed: container queries cannot read custom properties.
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

/** Twelve one-column cells, the column lines every other row is measured against. */
const twelve = Array.from({ length: 12 }, (_, index) => (
  <Grid.Item key={index} spans={{ compact: 1, medium: 1, expanded: 1 }} className="kit-showcase__column">
    <Cell>{String(index + 1)}</Cell>
  </Grid.Item>
));

/** 12 columns at every window class: a 4-column label and an 8-column body land on the same lines at 320px and at 1280px. */
export const TwelveColumns: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <Grid columns="12">
      {twelve}
      <Grid.Item span={4} spanMedium={4} spanCompact={4}>
        <Cell>label, 4/12</Cell>
      </Grid.Item>
      <Grid.Item spans={{ compact: 8, medium: 8, expanded: 8 }}>
        <Cell>body, 8/12</Cell>
      </Grid.Item>
      <Grid.Item>
        <Cell>full width by default</Cell>
      </Grid.Item>
    </Grid>
  ),
};

/** 12 columns on a compact window and 16 on wider ones; spans count the grid's own columns. */
export const SixteenColumns: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <Grid columns={{ medium: 16, expanded: 16 }}>
      <Grid.Item spans={{ compact: 4, medium: 4, expanded: 4 }}>
        <Cell>4 columns</Cell>
      </Grid.Item>
      <Grid.Item spans={{ compact: 8, medium: 12, expanded: 12 }}>
        <Cell>12 of 16, then 8 of 12</Cell>
      </Grid.Item>
      <Grid.Item>
        <Cell>full width by default</Cell>
      </Grid.Item>
    </Grid>
  ),
};

/** Under comfort a 12-column grid stacks its items in DOM order. */
export const TwelveColumnsComfort: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div data-comfort="">
      <Grid columns="12">
        <Grid.Item spans={{ compact: 4, medium: 4, expanded: 4 }}>
          <Cell>first</Cell>
        </Grid.Item>
        <Grid.Item spans={{ compact: 4, medium: 4, expanded: 4 }}>
          <Cell>second</Cell>
        </Grid.Item>
        <Grid.Item spans={{ compact: 4, medium: 4, expanded: 4 }}>
          <Cell>third</Cell>
        </Grid.Item>
      </Grid>
    </div>
  ),
};

/** A subgrid item over 8 columns: the items inside it sit on the page grid's column lines. */
export const Subgrid: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <Grid columns="12">
      {twelve}
      <Grid.Item spans={{ compact: 8, medium: 8, expanded: 8 }} subgrid className="kit-showcase__subgrid">
        <Grid.Item spans={{ compact: 3, medium: 3, expanded: 3 }}>
          <Cell>title, 3</Cell>
        </Grid.Item>
        <Grid.Item spans={{ compact: 5, medium: 5, expanded: 5 }}>
          <Cell>body, 5</Cell>
        </Grid.Item>
        <Grid.Item>
          <Cell>actions, the item&apos;s full 8</Cell>
        </Grid.Item>
      </Grid.Item>
      <Grid.Item spans={{ compact: 4, medium: 4, expanded: 4 }}>
        <Cell>aside, 4</Cell>
      </Grid.Item>
    </Grid>
  ),
};
