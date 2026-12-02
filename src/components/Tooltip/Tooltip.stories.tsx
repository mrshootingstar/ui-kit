import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { IconButton } from '../IconButton';
import { Tooltip } from './Tooltip';

const docs = `
A plain tooltip (React Aria \`TooltipTrigger\` and \`Tooltip\`): shown after a hover delay and at once on keyboard focus, hidden with Escape, linked to the control by \`aria-describedby\`. It only describes: the control keeps its own name, and nothing inside is interactive. Touch screens never show it, so it never holds anything a person needs.

**Props:** \`label\`, \`children\` (one kit Button, IconButton or other React Aria focusable element), \`placement\` (\`top\` by default, \`bottom\`, \`start\`, \`end\`), \`delay\`, \`className\`.

**Classes:** \`kit-tooltip\`.

**State hooks:** React Aria's \`[data-placement]\`, \`[data-entering]\`, \`[data-exiting]\`.

**Custom properties:** \`--kit-comp-tooltip-container\`, \`--kit-comp-tooltip-label\`, \`--kit-comp-tooltip-shape\`, \`--kit-comp-tooltip-padding-inline\`, \`--kit-comp-tooltip-padding-block\`, \`--kit-comp-tooltip-offset\`, \`--kit-comp-tooltip-max-width\`, \`--kit-comp-tooltip-label-{font,size,weight,line-height,tracking}\`.
`;

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  args: { label: 'Adds a new item', children: <IconButton icon={<Icon name="add" />} label="Add" /> },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__row"><Story /></div>],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OnFocus: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    const tooltip = await within(canvasElement.ownerDocument.body).findByRole('tooltip');
    await expect(tooltip).toHaveTextContent('Adds a new item');
  },
};

export const Bottom: Story = { args: { placement: 'bottom' } };
