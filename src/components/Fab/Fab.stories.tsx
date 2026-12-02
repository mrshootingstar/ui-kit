import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { StateHooks } from '../../stories/StateHooks';
import { Fab } from './Fab';

const docs = `
An extended floating action button (React Aria \`Button\`): the screen's one primary action, an icon and a label on a raised container with the house corner. Buttons are never round in the kit, so it keeps \`--kit-comp-fab-shape\` on the square house corner in every preset. It is at least 56px tall and never smaller than the tap-target tokens. Placing it, such as fixed at the bottom end above the content, is the layout's job.

**Props:** \`icon\` (required, decorative), \`children\` (the label, required), \`className\`, \`ref\`, and React Aria \`Button\` props (\`onPress\`, \`isDisabled\`, \`type\`, \`aria-*\` and the rest).

**Classes:** \`kit-fab\`, \`kit-fab__icon\`, \`kit-fab__label\`.

**State hooks:** \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\` (a dashed border beside the muted colour).

**Custom properties:** \`--kit-comp-fab-container\`, \`--kit-comp-fab-label\`, \`--kit-comp-fab-elevation\`, \`--kit-comp-fab-disabled-container\`, \`--kit-comp-fab-disabled-label\`, \`--kit-comp-fab-shape\`, \`--kit-comp-fab-height\`, \`--kit-comp-fab-padding-inline\`, \`--kit-comp-fab-gap\`, \`--kit-comp-fab-icon-size\`, \`--kit-comp-fab-label-{font,width,size,weight,line-height,tracking}\`.
`;

const meta = {
  title: 'Components/Fab',
  component: Fab,
  tags: ['autodocs'],
  args: { icon: <Icon name="add" />, children: 'New item' },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Fab>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'New item' })).toBeEnabled();
  },
};

export const Disabled: Story = { args: { isDisabled: true } };

export const LongLabel: Story = { args: { children: 'Create a new placeholder item with a long label' } };

/** Each state painted through its data-* hook. */
export const StateHooksMatrix: Story = {
  name: 'State hooks',
  render: () => (
    <StateHooks className="kit-fab" variants={['default']} hooks={['hovered', 'focus-visible', 'pressed', 'disabled']}>
      {(state) => (
        <>
          <span className="kit-fab__icon">
            <Icon name="add" />
          </span>
          <span className="kit-fab__label">{state}</span>
        </>
      )}
    </StateHooks>
  ),
};
