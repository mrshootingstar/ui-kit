import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../Button';
import { DateTimePicker, type DateTimePickerProps } from './DateTimePicker';

const docs = `
One moment, a day and a time to the minute (React Aria \`DatePicker\` at minute granularity). The popover holds the month and a time field (hour, minute and, on a 12-hour clock, AM/PM) with keyboard entry; the picker stays open after a day is chosen so the time can follow, and the description is repeated under the time field, such as the time zone the times are in.

**Variants:** \`field\` (the default) is the filled field with day and time segments and a button that opens the popover. \`display\` shows the moment as the screen's lead figure: the label above a filled bar holding the moment in display type, formatted for the locale, which opens the popover. The bar is a button named by the label and the moment; it keeps the target floor, the focus ring and the disabled shape cue.

Values are ISO local date-times to the minute (\`YYYY-MM-DDTHH:mm\`), with no time zone: the app converts to and from its zone.

**Props:** everything DateField takes, plus \`value\`, \`defaultValue\`, \`onChange\`, \`minValue\`, \`maxValue\` (all ISO moments), \`hourCycle\` (12 | 24; the locale's by default), \`variant\`, \`placeholder\` (the display figure while empty, default "Choose a date and time"), \`formatDisplay\` (\`(value) => string\`, the display figure's whole text from the moment, for a wording no locale gives; it wins over \`displayFormat\`), \`displayFormat\` (\`Intl.DateTimeFormatOptions\` for the display figure in place of the default weekday, day, short month, hour and minute; the locale, set by \`locale\` or \`LocaleProvider\`, still orders the parts; \`hourCycle\` applies unless the options set \`hourCycle\` or \`hour12\`; a time zone in them is ignored), \`today\`, \`firstDayOfWeek\`, \`isOpen\`, \`defaultOpen\`, \`onOpenChange\`, \`calendarLabel\`, \`previousLabel\`, \`nextLabel\`, \`timeLabel\` (the time field's label, default "Time"). Translate every label.

**Classes:** the DatePicker classes, plus \`kit-date-time-picker\`, \`kit-date-time-picker__label\`, \`kit-date-time-picker__bar\`, \`kit-date-time-picker__trigger\`, \`kit-date-time-picker__figure\` (\`[data-placeholder]\` while empty), \`kit-date-time-picker__time\`.

**Compact bar:** on the display variant, \`size="compact"\` uses headline type on a slimmer bar (about 48px tall), and \`descriptionPlacement="inline"\` puts the description beside the bar on one line, cut off with an ellipsis; in a tight row it shrinks to nothing rather than wrapping under the bar (the popover repeats it). An error still goes below. Name it with \`aria-label\` or \`aria-labelledby\` to drop the drawn label: the button's name is then that name followed by the moment.

**State hooks:** root \`[data-variant]\` (\`field\` | \`display\`), \`[data-size]\` (\`compact\`), \`[data-description]\` (\`inline\`) and the DatePicker hooks; trigger \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`.

**Custom properties:** \`--kit-comp-calendar-display-container\`, \`--kit-comp-calendar-display-trigger-font\`, \`--kit-comp-calendar-display-compact-*\` (padding and figure type), \`--kit-comp-calendar-display-label\`, \`--kit-comp-calendar-display-shape\`, \`--kit-comp-calendar-display-padding-block\`, \`--kit-comp-calendar-display-padding-inline\`, \`--kit-comp-calendar-display-figure-*\` (type), \`--kit-comp-calendar-time-gap\`, and the DatePicker's.
`;

type Labelled = Extract<DateTimePickerProps, { label: ReactNode }>;

const meta = {
  title: 'Components/DateTimePicker',
  component: DateTimePicker,
  tags: ['autodocs'],
  args: { label: 'Starts', today: '2026-12-01', onChange: fn() },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<Labelled>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Field: Story = {
  args: { defaultValue: '2026-12-06T07:00', hourCycle: 12, description: 'Times in Los Angeles time' },
};

/** The moment as the screen's lead figure on a filled bar; pressing it opens the month and the time field. */
export const Display: Story = {
  args: { variant: 'display', label: 'When', defaultValue: '2026-12-06T07:00', hourCycle: 12, minValue: '2026-12-01T00:00', description: 'Times in Los Angeles time' },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: /^When / });
    await userEvent.click(button);
    const dialog = await within(document.body).findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: /December 9, 2026/ }));
    await expect(args.onChange).toHaveBeenLastCalledWith('2026-12-09T07:00');
    await userEvent.keyboard('{Escape}');
  },
};

/** Empty: the figure shows the placeholder until a moment is chosen. */
export const DisplayEmpty: Story = {
  args: { variant: 'display', label: 'When', placeholder: 'Choose a time', description: 'Times in Los Angeles time' },
};

/** Opened, for the visual suite: the month above the time field and the zone line. */
export const DisplayOpen: Story = {
  args: { variant: 'display', label: 'When', defaultValue: '2026-12-06T19:30', hourCycle: 12, defaultOpen: true, description: 'Times in Los Angeles time' },
};

export const Disabled: Story = {
  args: { variant: 'display', label: 'When', defaultValue: '2026-12-06T07:00', isDisabled: true },
};

/** A compact bar named by aria-label with the description inline, as in a sticky phone bar beside a primary action. */
export const DisplayCompactInline: Story = {
  render: () => (
    <DateTimePicker
      variant="display"
      aria-label="Post time"
      size="compact"
      descriptionPlacement="inline"
      defaultValue="2026-12-06T07:00"
      hourCycle={12}
      today="2026-12-01"
      description="Best time for your audience on Saturday mornings"
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: /^Post time / })).toBeVisible();
  },
};

/** The compact figure with its own parts and a day-before-month locale: `displayFormat` picks the parts, `locale` orders them ("Sat 19 Dec, 7:00 am"). */
export const DisplayFormat: Story = {
  render: () => (
    <DateTimePicker
      variant="display"
      label="Post time"
      size="compact"
      locale="en-GB"
      hourCycle={12}
      displayFormat={{ weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }}
      defaultValue="2026-12-19T07:00"
      today="2026-12-01"
    />
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: /^Post time Sat 19 Dec, 7:00\sam$/ })).toBeVisible();
  },
};

/** A phone bar: the compact picker beside a fixed-width action; the description gives way rather than wrapping under the bar. */
export const DisplayCompactInRow: Story = {
  render: () => (
    <div className="kit-showcase__bar-row">
      <DateTimePicker
        variant="display"
        aria-label="Post time"
        size="compact"
        descriptionPlacement="inline"
        defaultValue="2026-12-06T07:00"
        hourCycle={12}
        today="2026-12-01"
        description="Los Angeles time"
      />
      <Button>Schedule post</Button>
    </div>
  ),
};
