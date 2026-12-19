import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { DateField, TimeField, type DateFieldProps } from './DateField';
import { LocaleProvider } from './LocaleScope';
import { Calendar } from './Calendar';

const docs = `
Filled fields that enter one day (React Aria \`DateField\`) or a time of day (\`TimeField\`), part by part: each part is a spin button that takes typed digits and the arrow keys. Labels sit above the value, with supporting and error text below, like TextField. A press anywhere on the container focuses the first part.

Values are ISO strings: days \`YYYY-MM-DD\`, times \`HH:mm\`; \`null\` is empty.

**Props (DateField):** \`label\`, \`aria-label\` or \`aria-labelledby\` (one is required), \`value\`, \`defaultValue\`, \`onChange(day)\`, \`minValue\`, \`maxValue\`, \`description\`, \`error\`, \`isDisabled\`, \`isReadOnly\`, \`isRequired\`, \`isInvalid\`, \`autoFocus\`, \`name\`, \`id\`, \`requiredLabel\`, \`className\`, \`ref\`, \`locale\` (a BCP 47 tag such as \`fr-FR\`: month and day names, first day of the week, date order and 12- or 24-hour time; inherited from the page, or from a \`LocaleProvider\` around it, when left out, and a change re-renders). \`LocaleProvider\` (\`locale\`, \`children\`) sets the locale of every kit date, time and calendar component inside it, \`Calendar\` and \`RangeCalendar\` included; a field's own \`locale\` wins. **TimeField** takes \`onChange(time)\`, \`hourCycle\` (\`12\` | \`24\`; the locale when left out) and \`minuteStep\` (the minute arrows step by it; typed minutes stay as typed) in place of \`minValue\` and \`maxValue\`.

**Classes:** \`kit-date-field\` (both), \`kit-time-field\`, \`kit-date-field__container\`, \`kit-date-field__label\`, \`kit-date-field__required\`, \`kit-date-field__input\`, \`kit-date-field__segment\`, \`kit-time-field__segments\`, \`kit-date-field__description\`, \`kit-date-field__error\`; shared \`kit-field__*\`.

**State hooks:** root \`[data-invalid]\`, \`[data-disabled]\`, \`[data-required]\`; segment \`[data-type]\`, \`[data-placeholder]\`, \`[data-focused]\`, \`[data-focus-visible]\`, \`[data-invalid]\`, \`[data-readonly]\`.

**Custom properties:** \`--kit-comp-calendar-segment-focus-container\`, \`--kit-comp-calendar-segment-focus-label\`, \`--kit-comp-calendar-segment-placeholder\`, \`--kit-comp-calendar-segment-target\` (the least width and height of each editable segment, 24px by default, so hour, minute and AM/PM are each a 24px target), \`--kit-comp-calendar-cell-shape\`; the field look from \`--kit-comp-text-field-*\`. Shared: \`--kit-sys-state-disabled-outline-style\`.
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

/** `locale` per field (#196): the same day and time in French and in British English, and a calendar in German from `LocaleProvider`, whatever the page's locale. */
export const Locale: Story = {
  render: () => (
    <div className="kit-showcase__stack">
      <DateField label="Date d'arrivée" defaultValue="2026-11-25" locale="fr-FR" />
      <TimeField label="Heure" defaultValue="19:00" locale="fr-FR" />
      <TimeField label="Start time" defaultValue="19:00" locale="en-GB" />
      <LocaleProvider locale="de-DE">
        <Calendar aria-label="Kalender" today="2026-11-25" previousLabel="Vorheriger Monat" nextLabel="Nächster Monat" />
      </LocaleProvider>
    </div>
  ),
};
