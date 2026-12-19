import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Badge } from '../Badge';
import { Icon } from '../../stories/icons';
import { List, ListItem } from './List';

const docs = `
A semantic list (\`ul\`, or \`ol\` with \`ordered\`) of \`ListItem\` rows: leading, overline, label, supporting and trailing text. A row with \`action\` is one React Aria \`Button\` (or \`Link\`, with \`href\`) as a whole, named by the action's label (include the row's visible label in it) and described by its supporting and trailing text. \`current\` marks the row for where the reader is now (\`aria-current\`).

**List props:** \`label\` (required), \`ordered\`, \`children\`, \`className\`.

**ListItem props:** \`label\` (required), \`overline\`, \`supporting\`, \`leading\`, \`trailing\`, \`action\` (\`{ label, onPress }\` or \`{ label, href }\`), \`current\`, \`className\`.

**Classes:** \`kit-list\`, \`kit-list-item\`, \`kit-list-item__row\`, \`kit-list-item__action\`, \`kit-list-item__leading\`, \`kit-list-item__text\`, \`kit-list-item__overline\`, \`kit-list-item__label\`, \`kit-list-item__supporting\`, \`kit-list-item__trailing\`.

**State hooks:** item \`[data-current]\`; action \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-current]\`.

**Custom properties:** \`--kit-comp-list-min-height\`, \`--kit-comp-list-padding-block\`, \`--kit-comp-list-padding-inline\`, \`--kit-comp-list-item-content-inset\` (the offset of a row's content from its start edge; computed on each row from \`--kit-comp-list-padding-inline\` and read by its start padding, so set that to change it), \`--kit-comp-list-gap\`, \`--kit-comp-list-label\`, \`--kit-comp-list-supporting\`, \`--kit-comp-list-leading\`, \`--kit-comp-list-divider\`, \`--kit-comp-list-divider-width\`, \`--kit-comp-list-current-container\`, \`--kit-comp-list-current-label\`, \`--kit-comp-list-current-weight\`, \`--kit-comp-list-current-indicator\` and \`--kit-comp-list-current-indicator-width\` (a bar at the current row's start edge, 0 and so off by default; set it, such as to 4px), \`--kit-comp-list-container\` (the list's own fill, transparent by default), \`--kit-comp-list-shape\`, \`--kit-comp-list-label-*\`, \`--kit-comp-list-supporting-*\`, \`--kit-comp-list-small-*\`.
`;

const meta = {
  title: 'Components/List',
  component: List,
  tags: ['autodocs'],
  args: { label: 'Lessons', children: null },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__stack"><Story /></div>],
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ReadOnly: Story = {
  render: (args) => (
    <List {...args}>
      <ListItem label="Introduction" supporting="Three short pages" trailing="Done" />
      <ListItem overline="Part 2" label="The basics" supporting="Seven short pages" trailing="3 of 7" />
      <ListItem leading={<Icon name="menuBook" />} label="Reference" supporting="Look things up" />
    </List>
  ),
};

export const Actionable: Story = {
  render: (args) => {
    const onPress = fn();
    return (
      <List {...args} ordered>
        <ListItem leading={<Icon name="checkCircle" />} label="Introduction" supporting="Three short pages" trailing={<Badge label="Done" status="success" />} action={{ label: 'Introduction', onPress }} />
        <ListItem leading={<Icon name="menuBook" />} label="The basics" supporting="Seven short pages" trailing="3 of 7" current action={{ label: 'The basics', onPress }} />
        <ListItem leading={<Icon name="menuBook" />} label="Reference" supporting="Look things up" action={{ label: 'Reference', href: '#reference' }} />
      </List>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const current = canvas.getByRole('button', { name: 'The basics' });
    await expect(current).toHaveAttribute('aria-current', 'true');
    await expect(current).toHaveAccessibleDescription('Seven short pages 3 of 7');
    await userEvent.click(current);
    await expect(canvas.getByRole('link', { name: 'Reference' })).toHaveAttribute('href', '#reference');
  },
};

/** Settings rows: a one-word label beside short trailing text, the shape that must wrap rather than overlap at large text. */
export const SettingsRows: Story = {
  args: { label: 'Settings' },
  render: (args) => {
    const onPress = fn();
    return (
      <List {...args}>
        <ListItem leading={<Icon name="person" />} label="Notifications" trailing="Change" action={{ label: 'Notifications: change', onPress }} />
        <ListItem leading={<Icon name="menuBook" />} label="Language" trailing="English (United Kingdom)" action={{ label: 'Language: change', onPress }} />
        <ListItem leading={<Icon name="checkCircle" />} label="Accessibility" trailing={<Badge label="On" status="success" />} action={{ label: 'Accessibility', onPress }} />
      </List>
    );
  },
};

/** A list on a coloured band, with its own container fill and a start bar on the current row, set by a theme through tokens. */
export const OnABand: Story = {
  decorators: [(Story) => <div className="kit-showcase__band"><Story /></div>],
  render: (args) => (
    <List {...args}>
      <ListItem label="Monday post" supporting="Draft, 2 photos" action={{ label: 'Monday post', onPress: fn() }} />
      <ListItem label="Weekend post" supporting="Draft, 1 video" current action={{ label: 'Weekend post', onPress: fn() }} />
      <ListItem label="Launch post" supporting="Scheduled" action={{ label: 'Launch post', onPress: fn() }} />
    </List>
  ),
};
