import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Switch } from './Switch';

const docs = `
A setting that takes effect at once (React Aria \`Switch\`). The label comes first and the track sits at the row's end; on, the handle grows, moves to the end and shows a check mark.

**Props:** \`children\` (the label), \`className\`, \`isSelected\`, \`defaultSelected\`, \`onChange\`, \`isDisabled\`, \`name\`, \`value\`.

**Classes:** \`kit-switch\`, \`kit-switch__label\`, \`kit-switch__track\`, \`kit-switch__handle\`, \`kit-switch__icon\`.

**State hooks:** \`[data-selected]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`, \`[data-readonly]\`.

**Custom properties:** \`--kit-comp-switch-track-width\`, \`--kit-comp-switch-track-height\`, \`--kit-comp-switch-handle-size\`, \`--kit-comp-switch-selected-handle-size\`, \`--kit-comp-switch-pressed-handle-size\`, \`--kit-comp-switch-icon-size\`, \`--kit-comp-switch-outline-width\`, \`--kit-comp-switch-track\`, \`--kit-comp-switch-outline\`, \`--kit-comp-switch-handle\`, \`--kit-comp-switch-selected-track\`, \`--kit-comp-switch-selected-handle\`, \`--kit-comp-switch-selected-icon\`, \`--kit-comp-switch-disabled\`, \`--kit-comp-switch-disabled-selected-handle\`, \`--kit-comp-switch-label\`, \`--kit-comp-switch-shape\` (round, from the switch anatomy), \`--kit-comp-switch-gap\`, \`--kit-comp-switch-toggle-duration\` (0 by default; set it to \`var(--kit-sys-motion-duration-medium)\` and the handle slides across with a small overshoot), \`--kit-comp-switch-toggle-easing\`, \`--kit-comp-switch-label-*\`. Shared: \`--kit-sys-state-disabled-outline-style\`.
`;

const meta = {
  title: 'Components/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: { children: 'Bigger text', onChange: fn() },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {
  play: async ({ canvasElement, args }) => {
    const control = within(canvasElement).getByRole('switch', { name: 'Bigger text' });
    await userEvent.click(control);
    await expect(args.onChange).toHaveBeenCalledWith(true);
    await expect(control).toBeChecked();
  },
};

/** `--kit-comp-switch-toggle-duration` above 0: the handle slides across and settles. */
export const Springy: Story = {
  decorators: [
    (Story) => (
      <div style={{ '--kit-comp-switch-toggle-duration': 'var(--kit-sys-motion-duration-medium)' } as CSSProperties}>
        <Story />
      </div>
    ),
  ],
};

export const On: Story = { args: { defaultSelected: true } };

export const Disabled: Story = { args: { isDisabled: true } };

export const DisabledOn: Story = { args: { isDisabled: true, defaultSelected: true } };
