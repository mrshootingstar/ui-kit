import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Steps } from './Steps';

const docs = `
A compact, non-interactive track of checkpoints in one line that wraps: the ones done, the current one with its detail, and the ones after it. An ordered list; the current step is \`aria-current="step"\`. Each state is a glyph shape (a filled tick, a thick ring, a thin ring) and a word read after the label, never colour alone.

**Props:** \`label\` (required, the list's accessible name), \`items\` (\`{ id, label, state, detail? }\`, state \`done\` | \`current\` | \`upcoming\`), \`stateLabels\` (the words read for each state, "done", "next" and "later" by default; translate them), \`className\`.

**Classes:** \`kit-steps\`, \`kit-steps__item\`, \`kit-steps__head\` (the glyph and label, kept together), \`kit-steps__glyph\`, \`kit-steps__mark\`, \`kit-steps__label\`, \`kit-steps__detail\`.

**State hooks:** item \`[data-state]\`.

**Custom properties:** \`--kit-comp-steps-gap\`, \`--kit-comp-steps-item-gap\`, \`--kit-comp-steps-glyph-size\`, \`--kit-comp-steps-step-marker-shape\`, \`--kit-comp-steps-done-container\`, \`--kit-comp-steps-done-mark\`, \`--kit-comp-steps-current-ring\`, \`--kit-comp-steps-upcoming-ring\`, \`--kit-comp-steps-label\`, \`--kit-comp-steps-upcoming-label\`, \`--kit-comp-steps-detail\`, \`--kit-comp-steps-label-*\`, \`--kit-comp-steps-detail-*\`.
`;

const meta = {
  title: 'Components/Steps',
  component: Steps,
  tags: ['autodocs'],
  args: {
    label: 'Reminders',
    items: [
      { id: '1h', label: 'After 1 hour', state: 'done' },
      { id: '24h', label: 'After 24 hours', state: 'done' },
      { id: '7d', label: 'After 7 days', state: 'current', detail: 'Wed 9 Dec' },
      { id: '30d', label: 'After 30 days', state: 'upcoming' },
    ],
  },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Steps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole('list', { name: 'Reminders' });
    await expect(within(list).getAllByRole('listitem')).toHaveLength(4);
    await expect(within(list).getByText('After 7 days').closest('li')).toHaveAttribute('aria-current', 'step');
  },
};

/** In a narrow list row the track wraps between steps, never inside a glyph and its label. */
export const Narrow: Story = {
  decorators: [(Story) => <div style={{ inlineSize: 220 }}><Story /></div>],
};
