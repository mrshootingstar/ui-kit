import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Checkbox } from './Checkbox';

const docs = `
An independent yes/no choice (React Aria \`Checkbox\`). The whole row is the target; the box sits centred in a target-size square. Checked shows a check mark, indeterminate a dash.

**Props:** \`children\` (the label), \`description\` (a line under the label, tied by \`aria-describedby\`, on the label's start edge; it does not fade when disabled; \`className\` and \`ref\` stay on the checkbox), \`className\`, \`isSelected\`, \`defaultSelected\`, \`onChange\`, \`isIndeterminate\`, \`isDisabled\`, \`isInvalid\`, \`isRequired\`, \`name\`, \`value\`.

**Classes:** \`kit-checkbox\`, \`kit-checkbox-field\` and \`kit-checkbox-field__description\` (with \`description\`), \`kit-checkbox__box\`, \`kit-checkbox__mark\`, \`kit-checkbox__label\`.

**State hooks:** \`[data-selected]\`, \`[data-indeterminate]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`, \`[data-invalid]\`, \`[data-readonly]\`, \`[data-required]\`; on the box \`[data-drawn]\` once a person has changed the box.

**Custom properties:** \`--kit-comp-checkbox-box-size\`, \`--kit-comp-checkbox-outline\`, \`--kit-comp-checkbox-outline-width\`, \`--kit-comp-checkbox-selected-container\`, \`--kit-comp-checkbox-selected-mark\`, \`--kit-comp-checkbox-error\`, \`--kit-comp-checkbox-error-mark\`, \`--kit-comp-checkbox-disabled\`, \`--kit-comp-checkbox-disabled-mark\`, \`--kit-comp-checkbox-label\`, \`--kit-comp-checkbox-shape\`, \`--kit-comp-checkbox-gap\`, \`--kit-comp-checkbox-mark-draw-duration\` (0 by default; set it to \`var(--kit-sys-motion-duration-medium)\` to draw the check mark in when a person checks the box, never on load), \`--kit-comp-checkbox-label-*\`, \`--kit-comp-checkbox-description\`, \`--kit-comp-checkbox-description-*\`. Shared: \`--kit-sys-target-min\`, \`--kit-sys-focus-*\`, \`--kit-sys-state-*\`.
`;

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  args: { children: 'Send me reminders', onChange: fn() },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {
  play: async ({ canvasElement, args }) => {
    const box = within(canvasElement).getByRole('checkbox', { name: 'Send me reminders' });
    await userEvent.click(box);
    await expect(args.onChange).toHaveBeenCalledWith(true);
    await expect(box).toBeChecked();
  },
};

/** `--kit-comp-checkbox-mark-draw-duration` above 0: the check mark is drawn when a person checks the box. */
export const DrawnMark: Story = {
  decorators: [
    (Story) => (
      <div style={{ '--kit-comp-checkbox-mark-draw-duration': 'var(--kit-sys-motion-duration-medium)' } as CSSProperties}>
        <Story />
      </div>
    ),
  ],
};

export const Checked: Story = { args: { defaultSelected: true } };

export const Indeterminate: Story = { args: { isIndeterminate: true, children: 'Select all' } };

export const Invalid: Story = { args: { isInvalid: true, children: 'I accept the terms' } };

export const Disabled: Story = { args: { isDisabled: true } };

export const DisabledChecked: Story = { args: { isDisabled: true, defaultSelected: true } };

/** A second line explaining the choice, read as the checkbox's description. */
export const WithDescription: Story = {
  args: { children: 'Post automatically', description: 'Scheduled posts go out at their time without asking you first.' },
};

export const DisabledWithDescription: Story = {
  args: { isDisabled: true, children: 'Post automatically', description: 'Connect an account to post automatically.' },
};
