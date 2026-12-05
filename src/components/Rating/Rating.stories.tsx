import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { Rating } from './Rating';

const docs = `
A row of \`max\` icon choices, such as a star rating (React Aria \`RadioGroup\` with \`orientation="horizontal"\` and one \`Radio\` per item). Single choice, no half values. Arrow keys move and choose (roving tabindex); Home and End jump to the first and last item. Items 1 to the value show \`selectedIcon\`, the rest \`icon\`, so chosen and unchosen differ by glyph shape (pass a filled and an outlined glyph), not by colour alone. Hovering item k with a pointer previews 1 to k without changing the value; there is no preview when disabled or read-only, or on touch.

**Naming:** each item's accessible name is \`valueText(n, max)\` (default \`\${n} of \${max}\`; pass a translated one), rendered as visually hidden text inside the item; the icons are hidden. The optional visible value (\`showValue\`) repeats the checked item's name, so it is \`aria-hidden\`.

**Props:** \`label\` (or \`aria-label\` / \`aria-labelledby\`), \`max\` (default 5), \`value\`, \`defaultValue\` (number or \`null\`), \`onChange(n)\`, \`icon\`, \`selectedIcon\`, \`valueText\`, \`showValue\`, \`description\`, \`error\`, \`isInvalid\`, \`isDisabled\`, \`isReadOnly\` (a stored rating: focusable and readable, cannot change), \`isRequired\`, \`requiredLabel\`, \`name\`, \`className\`, \`ref\`.

**Classes:** \`kit-rating\`, \`kit-rating__label\`, \`kit-rating__required\`, \`kit-rating__row\`, \`kit-rating__items\`, \`kit-rating__item\`, \`kit-rating__icon\`, \`kit-rating__value\`, \`kit-rating__description\`, \`kit-rating__error\`; shared \`kit-field__*\`.

**State hooks:** group \`[data-orientation]\`, \`[data-invalid]\`, \`[data-disabled]\`, \`[data-readonly]\`, \`[data-required]\`; item \`[data-filled]\` (shows the chosen glyph: up to the value, or up to the previewed item), \`[data-preview]\` (filled by a hover preview), \`[data-selected]\` (the checked item), \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`, \`[data-readonly]\`, \`[data-invalid]\`.

**Custom properties:** \`--kit-comp-rating-icon-size\`, \`--kit-comp-rating-padding\` (the target reaches the target tokens through it), \`--kit-comp-rating-gap\` (between targets), \`--kit-comp-rating-label-gap\`, \`--kit-comp-rating-shape\`, \`--kit-comp-rating-icon\`, \`--kit-comp-rating-selected\`, \`--kit-comp-rating-error\`, \`--kit-comp-rating-disabled\`, \`--kit-comp-rating-label\`, \`--kit-comp-rating-label-*\`, \`--kit-comp-rating-value\`, \`--kit-comp-rating-value-*\`.
`;

const meta = {
  title: 'Components/Rating',
  component: Rating,
  tags: ['autodocs'],
  args: { label: 'How was it?', icon: <Icon name="star" />, selectedIcon: <Icon name="starFilled" />, onChange: fn() },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Rating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { defaultValue: 2 },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: '3 of 5' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(3);
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('radio', { name: '4 of 5' })).toBeChecked();
    await userEvent.keyboard('{Home}');
    await expect(canvas.getByRole('radio', { name: '1 of 5' })).toBeChecked();
    await expect(canvas.getByRole('radio', { name: '1 of 5' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('radio', { name: '5 of 5' })).toBeChecked();
    await expect(args.onChange).toHaveBeenLastCalledWith(5);
  },
};

export const ReadOnly: Story = { args: { label: 'Average', defaultValue: 4, isReadOnly: true } };

export const Disabled: Story = { args: { defaultValue: 3, isDisabled: true } };

/** Disabled on the highest surface tier: the description, often the reason, stays readable. */
export const DisabledWithDescription: Story = {
  args: { defaultValue: 3, isDisabled: true, description: 'Booking closes 48 hours before the session.' },
  decorators: [(Story) => <div className="kit-showcase__tinted"><Story /></div>],
};

export const Invalid: Story = { args: { isRequired: true, error: 'Choose a rating.' } };

export const WithDescription: Story = { args: { description: 'One is lowest, five is highest.' } };

export const ShowValue: Story = {
  args: { max: 10, defaultValue: 7, showValue: true, valueText: (n: number, max: number) => `${n} out of ${max} points` },
};
