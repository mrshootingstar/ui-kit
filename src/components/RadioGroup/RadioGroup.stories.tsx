import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { RadioGroup } from './RadioGroup';

const docs = `
An exclusive choice among a few options (React Aria \`RadioGroup\` and \`Radio\`). Arrow keys move the choice; each row is a full target. The chosen option shows a filled dot inside its ring.

**Props:** \`label\` (required), \`description\`, \`error\`, \`requiredLabel\`, \`className\`, \`value\`, \`defaultValue\`, \`onChange\`, \`orientation\`, \`isRequired\`, \`isDisabled\`, \`isInvalid\`, \`name\`. Options are \`RadioGroup.Item\` (\`value\`, \`isDisabled\`, \`className\`).

**Classes:** \`kit-radio-group\`, \`kit-radio-group__label\`, \`kit-radio-group__required\`, \`kit-radio-group__items\`, \`kit-radio-group__description\`, \`kit-radio-group__error\`, \`kit-radio\`, \`kit-radio__control\`, \`kit-radio__dot\`, \`kit-radio__label\`.

**State hooks:** group \`[data-orientation]\`, \`[data-invalid]\`, \`[data-disabled]\`, \`[data-required]\`; item \`[data-selected]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`, \`[data-invalid]\`.

**Custom properties:** \`--kit-comp-radio-ring-size\`, \`--kit-comp-radio-dot-inset\`, \`--kit-comp-radio-outline\`, \`--kit-comp-radio-outline-width\`, \`--kit-comp-radio-selected\`, \`--kit-comp-radio-error\`, \`--kit-comp-radio-disabled\`, \`--kit-comp-radio-label\`, \`--kit-comp-radio-shape\` (round, from the radio anatomy), \`--kit-comp-radio-gap\`, \`--kit-comp-radio-label-*\`, \`--kit-comp-radio-group-label-*\`. Shared: \`--kit-sys-state-disabled-outline-style\`.
`;

const options = [
  <RadioGroup.Item key="a" value="daily">Daily</RadioGroup.Item>,
  <RadioGroup.Item key="b" value="weekly">Weekly</RadioGroup.Item>,
  <RadioGroup.Item key="c" value="never">Never</RadioGroup.Item>,
];

const meta = {
  title: 'Components/RadioGroup',
  component: RadioGroup,
  tags: ['autodocs'],
  args: { label: 'Reminders', onChange: fn(), children: options },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { defaultValue: 'weekly' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'Daily' }));
    await expect(args.onChange).toHaveBeenCalledWith('daily');
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'Weekly' })).toBeChecked();
  },
};

export const Horizontal: Story = { args: { orientation: 'horizontal', defaultValue: 'daily' } };

export const WithDescription: Story = { args: { description: 'You can change this later.' } };

export const Invalid: Story = { args: { error: 'Choose how often.' } };

export const Required: Story = { args: { isRequired: true } };

export const Disabled: Story = { args: { isDisabled: true, defaultValue: 'never' } };

export const DisabledOption: Story = {
  args: {
    children: [
      <RadioGroup.Item key="a" value="daily">Daily</RadioGroup.Item>,
      <RadioGroup.Item key="b" value="weekly" isDisabled>Weekly (unavailable)</RadioGroup.Item>,
    ],
  },
};
