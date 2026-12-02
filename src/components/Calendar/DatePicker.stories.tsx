import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { DatePicker, DateRangePicker, type DatePickerProps } from './DatePicker';

const docs = `
A filled date field with a calendar popover (React Aria \`DatePicker\`): type the day part by part, or open the calendar with the button at the field's end. \`DateRangePicker\` holds a start and an end day, both inclusive, with a range calendar. The popover portals into the nearest theme boundary and uses the family's one month view.

Values are ISO strings (\`YYYY-MM-DD\`, \`{ start, end }\`). \`unavailableReason(day)\` refuses days in the calendar, names the reason in its note line, and marks a typed unavailable day invalid.

**Props (DatePicker):** everything DateField takes, plus \`unavailableReason\`, \`today\`, \`firstDayOfWeek\`, \`isOpen\`, \`defaultOpen\`, \`onOpenChange\`, \`icon\` (the button's mark; a chevron by default), \`calendarLabel\`, \`previousLabel\`, \`nextLabel\`, \`defaultFocusedDay\` (the ISO day the calendar opens on, and typing starts from, while there is no value). **DateRangePicker** takes \`value\`, \`defaultValue\` and \`onChange(range)\` as ranges (\`onChange\` reports only whole ranges, or \`null\`), \`onPartialChange({ start, end })\` on every edit with each end or \`null\` (both \`null\` means cleared), and \`startName\` and \`endName\` in place of \`name\`.

**Classes:** \`kit-date-picker\` (both), \`kit-date-range-picker\`, \`kit-date-picker__anchor\`, \`kit-date-picker__container\`, \`kit-date-picker__value\`, \`kit-date-picker__label\`, \`kit-date-picker__required\`, \`kit-date-picker__inputs\`, \`kit-date-picker__separator\`, \`kit-date-picker__button\`, \`kit-date-picker__chevron\`, \`kit-date-picker__description\`, \`kit-date-picker__error\`, \`kit-date-picker__popover\`, \`kit-date-picker__dialog\`; the segments' \`kit-date-field__*\`, the calendar's \`kit-calendar__*\` and shared \`kit-field__*\`.

**State hooks:** root \`[data-open]\`, \`[data-invalid]\`, \`[data-disabled]\`, \`[data-required]\`; button \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`; popover \`[data-placement]\`; segment and cell hooks as in DateField and Calendar.

**Custom properties:** \`--kit-comp-calendar-popover-container\`, \`--kit-comp-calendar-popover-elevation\`, \`--kit-comp-calendar-popover-offset\`, \`--kit-comp-calendar-range-separator\`, the calendar's \`--kit-comp-calendar-*\` and the field look from \`--kit-comp-text-field-*\`. The button is at least \`--kit-sys-target-min\` square.
`;

const today = '2026-11-20';
const closed = (day: string) => (day === '2026-11-26' || day === '2026-11-27' ? 'Closed for maintenance' : null);

type Labelled = Extract<DatePickerProps, { label: ReactNode }>;

const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],
  args: { label: 'Start date', today, onChange: fn() },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<Labelled>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { defaultValue: '2026-11-25' },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /Show calendar/ }));
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: /November 24, 2026/ }));
    await expect(args.onChange).toHaveBeenCalledWith('2026-11-24');
  },
};

export const Empty: Story = {};

export const Open: Story = {
  args: { defaultValue: '2026-11-25', defaultOpen: true, minValue: '2026-11-10', unavailableReason: closed },
  play: async ({ canvasElement }) => {
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('dialog');
    await expect(within(dialog).getByRole('button', { name: /November 26, 2026/ })).toHaveAttribute('data-unavailable', 'true');
  },
};

export const Invalid: Story = { args: { defaultValue: '2026-11-26', unavailableReason: closed, error: 'That day is closed.' } };

export const Required: Story = { args: { isRequired: true, description: 'The first day of the stay.' } };

export const Disabled: Story = { args: { defaultValue: '2026-11-25', isDisabled: true } };

/** DateRangePicker: a start and an end day, with a range calendar. */
export const Range: Story = {
  render: () => <DateRangePicker label="Stay" today={today} defaultValue={{ start: '2026-11-23', end: '2026-11-25' }} minValue="2026-11-20" unavailableReason={closed} />,
};

export const RangeOpen: Story = {
  render: () => <DateRangePicker label="Stay" today={today} defaultValue={{ start: '2026-11-23', end: '2026-11-25' }} defaultOpen />,
};

export const RangeInvalid: Story = {
  render: () => <DateRangePicker label="Stay" today={today} defaultValue={{ start: '2026-11-23', end: '2026-11-25' }} error="Choose at least three nights." />,
};

export const RangeDisabled: Story = {
  render: () => <DateRangePicker label="Stay" today={today} defaultValue={{ start: '2026-11-23', end: '2026-11-25' }} isDisabled />,
};
