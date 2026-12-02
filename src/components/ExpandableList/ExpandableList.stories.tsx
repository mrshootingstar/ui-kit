import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { List, ListFigure, ListItem } from '../List';
import { Icon } from '../../stories/icons';
import { ExpandableList, ExpandableListItem } from './ExpandableList';

const docs = `
A semantic list (\`ul\`) whose rows open one at a time, built on React Aria \`DisclosureGroup\`. Each \`li\` holds a React Aria \`Disclosure\`: the whole row is its trigger button (\`aria-expanded\`, \`aria-controls\`), named by its leading, overline, label, supporting and trailing text in reading order, so its name matches what it shows. The open row shows its panel under the row's text, on the row's surface; the panel's content (such as the screen's primary action) comes right after the trigger in the Tab order. Opening another row closes the open one. A chevron turns to show open or closed. On narrow widths or large text the figure, text and status stack in one column, so the row never scrolls sideways.

\`ListFigure\` puts short text (a time, a date or a short name) in the display face with tabular figures, for the leading slot of a \`ListItem\` or an \`ExpandableListItem\`.

**ExpandableList props:** \`label\` (required), \`expandedKey\` (\`string | null\`, controlled), \`defaultExpandedKey\`, \`onExpandedChange\` (\`(key: string | null) => void\`), \`children\`, \`className\`.

**ExpandableListItem props:** \`id\` (required), \`label\` (required), \`overline\`, \`supporting\`, \`leading\`, \`trailing\`, \`current\`, \`children\` (the panel content, required), \`className\`, \`ref\` (the row), \`triggerRef\` (the trigger button, for moving focus to the row on arrival).

**ListFigure props:** \`children\` (required), \`className\`.

**Classes:** \`kit-expandable-list\`, \`kit-expandable-list__list\` (also \`kit-list\`), \`kit-expandable-list-item\` (also \`kit-list-item\`), \`kit-expandable-list-item__disclosure\`, \`kit-expandable-list-item__trigger\`, \`kit-expandable-list-item__leading\`, \`kit-expandable-list-item__text\`, \`kit-expandable-list-item__trailing\`, \`kit-expandable-list-item__chevron\`, \`kit-expandable-list-item__panel\`, \`kit-list-figure\`; the row's text uses the List classes \`kit-list-item__leading\`, \`kit-list-item__text\`, \`kit-list-item__overline\`, \`kit-list-item__label\`, \`kit-list-item__supporting\`, \`kit-list-item__trailing\`.

**State hooks:** item \`[data-current]\`; disclosure and panel \`[data-expanded]\`, disclosure \`[data-focus-visible-within]\`; trigger \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`.

**Custom properties:** \`--kit-comp-expandable-list-expanded-container\`, \`--kit-comp-expandable-list-chevron\`, \`--kit-comp-expandable-list-panel-padding-block\`, \`--kit-comp-expandable-list-stack-gap\`, \`--kit-comp-list-figure-font\`, \`--kit-comp-list-figure-width\`, \`--kit-comp-list-figure-size\`, \`--kit-comp-list-figure-weight\`, \`--kit-comp-list-figure-line-height\`, \`--kit-comp-list-figure-tracking\`; rows share the List tokens (\`--kit-comp-list-*\`).
`;

const meta = {
  title: 'Components/ExpandableList',
  component: ExpandableList,
  tags: ['autodocs'],
  args: { label: 'Today', children: null },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__stack"><Story /></div>],
} satisfies Meta<typeof ExpandableList>;

export default meta;
type Story = StoryObj<typeof meta>;

const rows = (
  <>
    <ExpandableListItem
      id="first"
      leading={<ListFigure>09:00</ListFigure>}
      label="Morning check"
      supporting="Room 2"
      trailing={<Badge label="Done" status="success" icon={<Icon name="checkCircle" />} />}
    >
      <Button>Open notes</Button>
    </ExpandableListItem>
    <ExpandableListItem
      id="second"
      leading={<ListFigure>10:30</ListFigure>}
      overline="Next"
      label="Planning session"
      supporting="Room 4, with three guests"
      trailing={<Badge label="Due" status="warning" icon={<Icon name="warning" />} />}
      current
    >
      <Button>Start session</Button>
    </ExpandableListItem>
    <ExpandableListItem id="third" leading={<ListFigure>14:15</ListFigure>} label="Review" supporting="Room 1">
      <Button>Join review</Button>
    </ExpandableListItem>
  </>
);

export const Schedule: Story = {
  render: (args) => <ExpandableList {...args}>{rows}</ExpandableList>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole('button', { name: /Morning check/ });
    const second = canvas.getByRole('button', { name: /Planning session/ });
    await expect(first).toHaveAccessibleName('09:00 Morning check Room 2 Done');
    await userEvent.click(first);
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Open notes' })).toHaveFocus();
    await userEvent.click(second);
    await expect(second).toHaveAttribute('aria-expanded', 'true');
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByRole('button', { name: 'Open notes' })).toBeNull();
  },
};

export const OpenAtFirst: Story = {
  render: (args) => (
    <ExpandableList {...args} defaultExpandedKey="second">
      {rows}
    </ExpandableList>
  ),
};

function Controlled(args: { label: string }) {
  const [open, setOpen] = useState<string | null>('third');
  return (
    <ExpandableList {...args} expandedKey={open} onExpandedChange={setOpen}>
      {rows}
    </ExpandableList>
  );
}

export const ControlledOpenRow: Story = {
  render: (args) => <Controlled label={args.label} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const third = canvas.getByRole('button', { name: /Review/ });
    await expect(third).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(third);
    await expect(third).toHaveAttribute('aria-expanded', 'false');
  },
};

export const FigureInListItem: Story = {
  render: () => (
    <List label="Dates">
      <ListItem leading={<ListFigure>Mon 4</ListFigure>} label="Planting day" supporting="Two beds" trailing={<Badge label="Done" status="success" icon={<Icon name="checkCircle" />} />} />
      <ListItem leading={<ListFigure>Tue 5</ListFigure>} label="Watering" supporting="All beds" />
    </List>
  ),
};
