import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { LinearProgress } from './LinearProgress';

const docs = `
Determinate or indeterminate linear progress (React Aria \`ProgressBar\`). A determinate bar ends in a stop mark so its end is visible without colour; an unknown amount is \`isIndeterminate\`, never announced as zero. Under reduced motion the indeterminate bar rests in the middle.

**Props:** \`label\` (required, the accessible name), \`valueText\` (the value in words), \`className\`, \`value\`, \`minValue\`, \`maxValue\`, \`isIndeterminate\`, \`indeterminateStyle\` (\`sweep\`, the default, or \`flow\`: the theme's colours flowing along the whole track, for an answer being written or a search; always say what is happening in words beside it), \`id\`.

**Classes:** \`kit-linear-progress\`, \`kit-linear-progress__track\`, \`kit-linear-progress__indicator\`, \`kit-linear-progress__stop\`.

**State hooks:** \`[data-indeterminate]\`, \`[data-indeterminate-style]\` (only while indeterminate); \`[aria-valuenow]\` while determinate.

**Custom properties:** \`--kit-comp-linear-progress-height\`, \`--kit-comp-linear-progress-indicator\`, \`--kit-comp-linear-progress-track\`, \`--kit-comp-linear-progress-shape\` (the bar shape), \`--kit-comp-linear-progress-progress-dot-shape\` (round, from the progress-dot anatomy), \`--kit-comp-linear-progress-indeterminate-width\`, \`--kit-comp-linear-progress-period\`, \`--kit-comp-linear-progress-flow-start\`, \`--kit-comp-linear-progress-flow-middle\`, \`--kit-comp-linear-progress-flow-end\`, \`--kit-comp-linear-progress-flow-period\`.
`;

const meta = {
  title: 'Components/LinearProgress',
  component: LinearProgress,
  tags: ['autodocs'],
  args: { label: 'Course progress', value: 40 },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<typeof LinearProgress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Determinate: Story = {
  args: { value: 12, maxValue: 30, valueText: '12 of 30 lessons' },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: 'Course progress' });
    await expect(bar).toHaveAttribute('aria-valuenow', '12');
    await expect(bar).toHaveAttribute('aria-valuetext', '12 of 30 lessons');
  },
};

export const Empty: Story = { args: { value: 0 } };

export const Complete: Story = { args: { value: 100 } };

export const Indeterminate: Story = {
  args: { label: 'Saving', isIndeterminate: true, value: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('progressbar', { name: 'Saving' })).not.toHaveAttribute('aria-valuenow');
  },
};

/** `indeterminateStyle="flow"`: for an answer being written, with its state in words beside it. */
export const Flow: Story = {
  args: { label: 'Writing an answer', isIndeterminate: true, indeterminateStyle: 'flow', value: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('progressbar', { name: 'Writing an answer' })).not.toHaveAttribute('aria-valuenow');
  },
};
