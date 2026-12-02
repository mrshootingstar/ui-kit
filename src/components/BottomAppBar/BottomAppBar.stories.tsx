import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { BottomAppBar } from './BottomAppBar';

const docs = `
A toolbar at the bottom of a screen (React Aria \`Toolbar\`): the screen's actions, and an optional primary action at the far end. Every action is a visible button; arrow keys move between them. It pads itself clear of the device's bottom safe area.

**Props:** \`label\` (required, the toolbar's name), \`children\`, \`primary\`, \`className\`, \`ref\`.

**Classes:** \`kit-bottom-app-bar\`, \`kit-bottom-app-bar__actions\`, \`kit-bottom-app-bar__primary\`.

**State hooks:** none of its own; React Aria's \`[data-orientation]\`.

**Custom properties:** \`--kit-comp-bottom-app-bar-container\`, \`--kit-comp-bottom-app-bar-icon\`, \`--kit-comp-bottom-app-bar-height\`, \`--kit-comp-bottom-app-bar-padding-inline\`, \`--kit-comp-bottom-app-bar-gap\`, \`--kit-comp-bottom-app-bar-shape\`.
`;

const meta = {
  title: 'Components/BottomAppBar',
  component: BottomAppBar,
  tags: ['autodocs'],
  args: {
    label: 'Item actions',
    children: (
      <>
        <IconButton icon={<Icon name="info" />} label="Details" />
        <IconButton icon={<Icon name="settings" />} label="Settings" />
      </>
    ),
  },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof BottomAppBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Actions: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('toolbar', { name: 'Item actions' })).toBeInTheDocument();
  },
};

export const WithPrimary: Story = { args: { primary: <Button iconStart={<Icon name="add" />}>New item</Button> } };
