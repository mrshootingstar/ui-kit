import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Slider } from './Slider';

const docs = `
One value picked along a range (React Aria \`Slider\`). The value shows at the label row's end. Arrow keys step, Page Up/Down jump, Home and End go to the ends. The thumb is a full target square with a bar handle drawn in it.

**Props:** \`label\` (required), \`className\`, \`value\`, \`defaultValue\`, \`onChange\`, \`onChangeEnd\`, \`minValue\`, \`maxValue\`, \`step\`, \`formatOptions\`, \`isDisabled\`.

**Classes:** \`kit-slider\`, \`kit-slider__label\`, \`kit-slider__output\`, \`kit-slider__track\`, \`kit-slider__rail\`, \`kit-slider__fill\`, \`kit-slider__thumb\`.

**State hooks:** root \`[data-disabled]\`, \`[data-orientation]\`; thumb \`[data-dragging]\`, \`[data-hovered]\`, \`[data-focus-visible]\`, \`[data-disabled]\`.

**Custom properties:** \`--kit-comp-slider-track-height\`, \`--kit-comp-slider-handle-width\`, \`--kit-comp-slider-handle-height\`, \`--kit-comp-slider-active-track\`, \`--kit-comp-slider-inactive-track\`, \`--kit-comp-slider-handle\`, \`--kit-comp-slider-disabled\`, \`--kit-comp-slider-label\`, \`--kit-comp-slider-track-shape\`, \`--kit-comp-slider-handle-shape\`, \`--kit-comp-slider-gap\`, \`--kit-comp-slider-label-*\`. Shared: \`--kit-sys-state-disabled-outline-style\`.
`;

const meta = {
  title: 'Components/Slider',
  component: Slider,
  tags: ['autodocs'],
  args: { label: 'Volume', defaultValue: 40, onChange: fn() },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const slider = within(canvasElement).getByRole('slider', { name: 'Volume' });
    await userEvent.click(slider);
    await userEvent.keyboard('{ArrowRight}');
    await expect(args.onChange).toHaveBeenLastCalledWith(41);
  },
};

export const Stepped: Story = { args: { label: 'Rating', minValue: 1, maxValue: 5, step: 1, defaultValue: 3 } };

export const Percent: Story = { args: { label: 'Speed', minValue: 0, maxValue: 1, step: 0.05, defaultValue: 0.5, formatOptions: { style: 'percent' } } };

export const Disabled: Story = { args: { isDisabled: true } };
