import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { iconPath, iconViewBox } from '../../icons';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { Select } from '../Select';
import { TextArea } from '../TextField';
import { Timeline } from './Timeline';

const docs = `
An ordered sequence on a vertical rail (an \`ol\`), for steps that hold fields: each \`Timeline.Node\` has a marker on the rail, an optional \`time\` line and any content. Content sets the height and the rail stretches with it; nothing scrolls inside. The marker is a shape as well as a colour (\`filled\` disc, \`ring\`, \`error\` square, \`end\` bar), \`aria-hidden\`, and its meaning is read as a word after the time (\`markerLabels\` on the timeline, or \`markerLabel\` on a node; translate them).

A node's \`connector\` is content on the rail's line before it, such as the wait since the node above; it belongs to that node's list item rather than being an item of its own. Controls inside keep their own 48px targets.

**Props:** \`Timeline\`: \`label\` (required, the list's name), \`markerLabels\` ("done", "upcoming", "needs attention", "end" by default), \`children\`, \`className\`. \`Timeline.Node\`: \`marker\` (\`filled\` | \`ring\` | \`error\` | \`end\`; \`ring\` by default), \`markerLabel\`, \`time\`, \`connector\`, \`children\`, \`className\`.

**Classes:** \`kit-timeline\`, \`kit-timeline__node\`, \`kit-timeline__rail\`, \`kit-timeline__line\`, \`kit-timeline__marker\`, \`kit-timeline__connector\`, \`kit-timeline__body\`, \`kit-timeline__time\`.

**State hooks:** node \`[data-marker]\`.

**Custom properties:** \`--kit-comp-timeline-rail-width\`, \`--kit-comp-timeline-rail-color\`, \`--kit-comp-timeline-marker-size\`, \`--kit-comp-timeline-marker\`, \`--kit-comp-timeline-marker-ring\`, \`--kit-comp-timeline-marker-ring-width\`, \`--kit-comp-timeline-marker-error\`, \`--kit-comp-timeline-marker-end\`, \`--kit-comp-timeline-progress-dot-shape\`, \`--kit-comp-timeline-column-gap\`, \`--kit-comp-timeline-node-gap\`, \`--kit-comp-timeline-body-gap\`, \`--kit-comp-timeline-time\`, \`--kit-comp-timeline-time-*\`.
`;

const icon = (name: 'delete' | 'add') => (
  <svg viewBox={iconViewBox} fill="currentColor" aria-hidden="true">
    <path d={iconPath(name)} />
  </svg>
);

const wait = (label: string, value: string) => (
  <Select native label={label} defaultValue={value}>
    <Select.Option value="1h">1 hour later</Select.Option>
    <Select.Option value="1d">1 day later</Select.Option>
    <Select.Option value="7d">7 days later</Select.Option>
  </Select>
);

const meta = {
  title: 'Components/Timeline',
  component: Timeline,
  tags: ['autodocs'],
  args: { label: 'Follow-ups', children: null },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A sequence in a narrow card: a fixed first step, waits on the rail, steps with fields, and an end node. */
export const WithFields: Story = {
  render: (args) => (
    <div className="kit-showcase__narrow-card">
      <Timeline {...args}>
        <Timeline.Node marker="filled" time="Mon 7 Dec, 9:00">
          The post goes out.
        </Timeline.Node>
        <Timeline.Node marker="ring" time="Tue 8 Dec, 9:00" connector={wait('Wait before reminder 1', '1d')}>
          <TextArea label="Reminder 1" defaultValue="Last day to join." />
          <IconButton icon={icon('delete')} label="Remove reminder 1" />
        </Timeline.Node>
        <Timeline.Node marker="error" time="No time set" connector={wait('Wait before reminder 2', '7d')}>
          <TextArea label="Reminder 2" error="Write the reminder." />
          <IconButton icon={icon('delete')} label="Remove reminder 2" />
        </Timeline.Node>
        <Timeline.Node marker="end">
          <Button variant="text" iconStart={icon('add')}>
            Add reminder
          </Button>
        </Timeline.Node>
      </Timeline>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole('list', { name: 'Follow-ups' });
    await expect(within(list).getAllByRole('listitem')).toHaveLength(4);
  },
};
