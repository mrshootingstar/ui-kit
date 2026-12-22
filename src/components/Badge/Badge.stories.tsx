import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { Badge, type BadgeStatus } from './Badge';

const statuses: BadgeStatus[] = ['neutral', 'success', 'warning', 'error', 'tertiary'];

const docs = `
A non-interactive count or status. Its words carry the meaning; the status colour only adds to them. Status colours come from their own roles (\`--kit-sys-color-success*\`, \`--kit-sys-color-warning*\`, \`--kit-sys-color-error*\`), apart from the brand seeds.

**Props:** \`label\` (required), \`status\` (\`neutral\` | \`success\` | \`warning\` | \`error\` | \`tertiary\`, the scheme's accent role for a mark that is not a status), \`icon\`, \`className\`.

**Classes:** \`kit-badge\`, \`kit-badge__icon\`, \`kit-badge__label\`.

**State hooks:** \`[data-status]\`.

**Custom properties:** \`--kit-comp-badge-height\`, \`--kit-comp-badge-padding-inline\`, \`--kit-comp-badge-gap\`, \`--kit-comp-badge-icon-size\`, \`--kit-comp-badge-shape\`, \`--kit-comp-badge-{neutral,success,warning,error,tertiary}-container\`, \`--kit-comp-badge-{neutral,success,warning,error,tertiary}-label\`, \`--kit-comp-badge-label-*\`.
`;

const meta = {
  title: 'Components/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: { label: '12 new' },
  argTypes: { status: { control: 'inline-radio', options: statuses } },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('12 new').parentElement).toHaveAttribute('data-status', 'neutral');
  },
};

/** In a narrow container a long label wraps and the badge grows taller; it never passes the container's edge. */
export const LongLabel: Story = {
  args: { label: 'Added to every new post' },
  render: (args) => (
    <div style={{ inlineSize: '8rem' }}>
      <Badge {...args} />
    </div>
  ),
};

export const Statuses: Story = {
  render: () => (
    <div className="kit-showcase__row">
      <Badge label="Draft" />
      <Badge label="Passed" status="success" icon={<Icon name="checkCircle" />} />
      <Badge label="Due soon" status="warning" icon={<Icon name="warning" />} />
      <Badge label="Failed" status="error" icon={<Icon name="error" />} />
      <Badge label="Featured" status="tertiary" />
    </div>
  ),
};
