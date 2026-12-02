import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { DateField, TimeField, type DateFieldProps } from './DateField';

const docs = `
Filled fields that enter one day (React Aria \`DateField\`) or a time of day (\`TimeField\`), part by part: each part is a spin button that takes typed digits and the arrow keys. Labels sit above the value, with supporting and error text below, like TextField. A press anywhere on the container focuses the first part.

Values are ISO strings: days \`YYYY-MM-DD\`, times \`HH:mm\`; \`null\` is empty.

**Props (DateField):** \`label\`, \`aria-label\` or \`aria-labelledby\` (one is required), \`value\`, \`defaultValue\`, \`onChange(day)\`, \`minValue\`, \`maxValue\`, \`description\`, \`error\`, \`isDisabled\`, \`isReadOnly\`, \`isRequired\`, \`isInvalid\`, \`autoFocus\`, \`name\`, \`id\`, \`requiredLabel\`, \`className\`, \`ref\`. **TimeField** takes \`onChange(time)\`, \`hourCycle\` (\`12\` | \`24\`; the locale when left out) and \`minuteStep\` (the minute arrows step by it; typed minutes stay as typed) in place of \`minValue\` and \`maxValue\`.

**Classes:** \`kit-date-field\` (both), \`kit-time-field\`, \`kit-date-field__container\`, \`kit-date-field__label\`, \`kit-date-field__required\`, \`kit-date-field__input\`, \`kit-date-field__segment\`, \`kit-time-field__segments\`, \`kit-date-field__description\`, \`kit-date-field__error\`; shared \`kit-field__*\`.

**State hooks:** root \`[data-invalid]\`, \`[data-disabled]\`, \`[data-required]\`; segment \`[data-type]\`, \`[data-placeholder]\`, \`[data-focused]\`, \`[data-focus-visible]\`, \`[data-invalid]\`, \`[data-readonly]\`.

**Custom properties:** \`--kit-comp-calendar-segment-focus-container\`, \`--kit-comp-calendar-segment-focus-label\`, \`--kit-comp-calendar-segment-placeholder\`, \`--kit-comp-calendar-cell-shape\`; the field look from \`--kit-comp-text-field-*\`. Shared: \`--kit-sys-state-disabled-outline-style\`.
`;

type Labelled = Extract<DateFieldProps, { label: ReactNode }>;

const meta = {
  title: 'Components/DateField',
  component: DateField,
  tags: ['autodocs'],
  args: { label: 'Start date', onChange: fn() },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<Labelled>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const WithValue: Story = {
  args: { defaultValue: '2026-11-25' },
  play: async ({ canvasElement, args }) => {
    const [month] = within(canvasElement).getAllByRole('spinbutton');
    await userEvent.click(month!);
    await userEvent.keyboard('{ArrowUp}');
    await expect(args.onChange).toHaveBeenCalledWith('2026-12-25');
  },
};

export const WithDescription: Story = { args: { defaultValue: '2026-11-25', description: 'The first day of the stay.' } };

export const Invalid: Story = { args: { defaultValue: '2026-11-25', error: 'Choose a day after today.' } };

export const Required: Story = { args: { isRequired: true } };

export const Disabled: Story = { args: { defaultValue: '2026-11-25', isDisabled: true } };

export const ReadOnly: Story = { args: { defaultValue: '2026-11-25', isReadOnly: true } };

/** TimeField in 24-hour entry with a 15-minute step. */
export const Time24: Story = {
  render: () => <TimeField label="Start time" defaultValue="19:00" hourCycle={24} minuteStep={15} />,
};

/** TimeField in 12-hour entry with a day period. */
export const Time12: Story = {
  render: () => <TimeField label="End time" defaultValue="07:30" hourCycle={12} />,
};

export const TimeInvalid: Story = {
  render: () => <TimeField label="End time" defaultValue="06:00" hourCycle={24} error="End after the start." />,
};

export const TimeDisabled: Story = {
  render: () => <TimeField label="Start time" defaultValue="19:00" hourCycle={24} isDisabled />,
};
