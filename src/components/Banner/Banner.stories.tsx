import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { Banner } from './Banner';

const docs = `
A full-width message under a page title: a Callout (same tones, icon, title, \`announce\` and one \`action\`) with an optional dismiss control at the far end. Give it an icon and words; the tone is never carried by colour alone. The app removes the banner when the dismiss control is pressed.

**Props:** every Callout prop (\`status\`, \`title\`, \`icon\`, \`children\`, \`action\`, \`announce\`, \`className\`, \`ref\`) and \`closeAction\` (a dismiss control, such as an IconButton with a close icon).

**Classes:** \`kit-banner\` on the Callout root (\`kit-callout\`), \`kit-banner__close\` inside \`kit-callout__action\`.

**State hooks:** Callout's \`[data-status]\`.

**Custom properties:** \`--kit-comp-banner-action-gap\`, and Callout's \`--kit-comp-callout-*\`.
`;

function Dismissable() {
  const [shown, setShown] = useState(true);
  if (!shown) return <p>Dismissed.</p>;
  return (
    <Banner
      title="Checkout cancelled"
      icon={<Icon name="info" />}
      action={<Button variant="text">Try again</Button>}
      closeAction={<IconButton icon={<Icon name="close" />} label="Dismiss" onPress={() => setShown(false)} />}
    >
      Nothing was charged.
    </Banner>
  );
}

const meta = {
  title: 'Components/Banner',
  component: Banner,
  tags: ['autodocs'],
  args: { children: 'Two entries are waiting for a decision.' },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<typeof Banner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Dismiss: Story = {
  render: () => <Dismissable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss' }));
    await expect(canvas.getByText('Dismissed.')).toBeVisible();
  },
};

export const ErrorWithAction: Story = {
  args: {
    status: 'error',
    icon: <Icon name="error" />,
    title: 'Out of balance',
    children: 'The totals differ by 4.20.',
    announce: 'assertive',
    action: <Button variant="text">Review</Button>,
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('alert')).toHaveClass('kit-banner', 'kit-callout');
  },
};
