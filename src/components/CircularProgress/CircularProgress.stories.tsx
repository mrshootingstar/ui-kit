import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { CircularProgress } from './CircularProgress';

const docs = `
Determinate or indeterminate circular progress (React Aria \`ProgressBar\`), for compact places such as a card or a button row; use LinearProgress across a page. An unknown amount is \`isIndeterminate\`, never announced as zero. Under reduced motion the indeterminate arc stands still.

**Props:** \`label\` (required, the accessible name), \`valueText\`, \`className\`, \`value\`, \`minValue\`, \`maxValue\`, \`isIndeterminate\`, \`id\`.

**Classes:** \`kit-circular-progress\`, \`kit-circular-progress__svg\`, \`kit-circular-progress__track\`, \`kit-circular-progress__indicator\`.

**State hooks:** \`[data-indeterminate]\`; \`[aria-valuenow]\` while determinate.

**Custom properties:** \`--kit-comp-circular-progress-size\`, \`--kit-comp-circular-progress-width\`, \`--kit-comp-circular-progress-indicator\`, \`--kit-comp-circular-progress-track\`, \`--kit-comp-circular-progress-period\`.
`;

const meta = {
  title: 'Components/CircularProgress',
  component: CircularProgress,
  tags: ['autodocs'],
  args: { label: 'Upload', value: 40 },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof CircularProgress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Determinate: Story = {
  args: { value: 3, maxValue: 8, valueText: '3 of 8 files' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('progressbar', { name: 'Upload' })).toHaveAttribute('aria-valuetext', '3 of 8 files');
  },
};

export const Complete: Story = { args: { value: 100 } };

export const Indeterminate: Story = { args: { label: 'Loading', isIndeterminate: true, value: undefined } };
