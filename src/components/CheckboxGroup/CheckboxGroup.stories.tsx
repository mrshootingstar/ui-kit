import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Checkbox } from '../Checkbox';
import { CheckboxGroup } from './CheckboxGroup';

const docs = `
Several independent choices under one label (React Aria \`CheckboxGroup\`). The label names the group in the same type role as a \`RadioGroup\`'s label (title-small), and the group's \`description\` describes it; React Aria also reads the group's description after each item's own. The items are kit \`Checkbox\` elements, each with a \`value\` and an optional \`description\` line.

**Props:** \`label\` (required), \`value\`, \`defaultValue\`, \`onChange(values)\`, \`description\`, \`error\` (the error state, shown under the description), \`isInvalid\`, \`isRequired\` (an asterisk named by \`requiredLabel\`, default "required"), \`isDisabled\`, \`orientation\` (\`vertical\` | \`horizontal\`), \`name\`, \`className\`.

**Classes:** \`kit-checkbox-group\`, \`kit-checkbox-group__items\`, and the field's \`kit-field__label\`, \`kit-field__description\`, \`kit-field__error\`.

**State hooks:** \`[data-orientation]\`, \`[data-disabled]\`, \`[data-invalid]\`, \`[data-required]\`.

**Custom properties:** \`--kit-comp-checkbox-group-gap\`, \`--kit-comp-checkbox-group-label\`, \`--kit-comp-checkbox-group-label-*\`; the items take the \`Checkbox\` tokens.
`;

const accounts = [
  ['studio', 'Studio account', 'Posts as the studio.'],
  ['personal', 'Personal account', 'Posts as you; only you can reply.'],
  ['shop', 'Shop account', undefined],
] as const;

const meta = {
  title: 'Components/CheckboxGroup',
  component: CheckboxGroup,
  tags: ['autodocs'],
  args: { label: 'Post to', description: 'Choose one or more accounts.', defaultValue: ['studio'], children: null },
  render: (args) => (
    <CheckboxGroup {...args}>
      {accounts.map(([value, label, description]) => (
        <Checkbox key={value} value={value} description={description}>
          {label}
        </Checkbox>
      ))}
    </CheckboxGroup>
  ),
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof CheckboxGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole('group', { name: 'Post to' });
    await expect(group).toHaveAccessibleDescription('Choose one or more accounts.');
    await userEvent.click(within(group).getByRole('checkbox', { name: 'Shop account' }));
    await expect(within(group).getByRole('checkbox', { name: 'Shop account' })).toBeChecked();
  },
};

export const WithError: Story = { args: { isRequired: true, defaultValue: [], error: 'Choose at least one account.' } };

export const Disabled: Story = { args: { isDisabled: true } };
