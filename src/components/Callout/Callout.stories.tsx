import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Button } from '../Button';
import { Link } from '../Link';
import { Callout } from './Callout';

const docs = `
An inline message on a tonal container. \`status\` sets the tone (neutral, success, warning, error); the words carry the meaning, never the colour alone. \`announce\` makes it a live region: \`polite\` (\`role="status"\`) or \`assertive\` (\`role="alert"\`, for errors that block the task).

**Props:** \`status\`, \`emphasis\` (\`high\` | \`low\`), \`title\`, \`icon\` (decorative; a \`low\` callout shows its status glyph when it is left out, \`null\` for none), \`children\`, \`action\` (one action, such as a Button), \`announce\`, \`className\`, \`ref\`.

**Classes:** \`kit-callout\`, \`kit-callout__icon\`, \`kit-callout__main\` (the text and the action, wrapping), \`kit-callout__content\`, \`kit-callout__title\`, \`kit-callout__body\`, \`kit-callout__action-row\`, \`kit-callout__action\`.

**State hooks:** \`[data-status]\`, \`[data-emphasis]\`.

**Emphasis:** \`high\` (the default) fills the status container. \`low\` is a pale wash of the status colour (10% over the low surface tier) with on-surface words, links and buttons in their own ink, and a start-edge bar in the status colour, for a message that must not be the loudest thing on the page. \`Banner\` takes it too. Tokens \`--kit-comp-callout-{neutral,success,warning,error}-low-{container,edge}\`, \`-low-label\`, \`-low-action\`, \`-low-edge-width\`.

**Actions:** in a success, warning or error callout, a \`Link\` and an outlined or text \`Button\` take the callout's label ink, so they read at 4.5:1 on its container.

**Custom properties:** \`--kit-comp-callout-{neutral,success,warning,error}-container\`, \`--kit-comp-callout-{neutral,success,warning,error}-label\`, \`--kit-comp-callout-shape\`, \`--kit-comp-callout-padding\`, \`--kit-comp-callout-gap\`, \`--kit-comp-callout-icon-size\`, \`--kit-comp-callout-title-{font,size,weight,line-height,tracking}\`, \`--kit-comp-callout-body-{font,size,weight,line-height,tracking}\`.
`;

const meta = {
  title: 'Components/Callout',
  component: Callout,
  tags: ['autodocs'],
  args: { children: 'Changes are saved as you type.' },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<typeof Callout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {};

export const Success: Story = {
  args: { status: 'success', title: 'Right', children: 'The answer matches.', announce: 'polite' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toHaveTextContent('Right');
  },
};

export const Warning: Story = { args: { status: 'warning', title: 'Check the units', children: 'The answer has no unit.' } };

export const ErrorStatus: Story = {
  args: {
    status: 'error',
    title: 'Not saved',
    children: 'The last change could not be saved.',
    announce: 'assertive',
    action: <Button variant="text">Retry</Button>,
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('alert')).toHaveAttribute('data-status', 'error');
  },
};

/** A link in a status callout takes the callout's ink, and on a phone or at large text the action moves under the text. */
export const LinkAndAction: Story = {
  args: {
    status: 'warning',
    title: 'Reconnect needed',
    children: (
      <>
        Posting paused for two accounts. <Link href="#accounts">See which accounts</Link>
      </>
    ),
    action: <Button variant="text">Reconnect</Button>,
  },
};

/** On a phone at large text an action wider than the text's column starts under the icon instead of passing the edge. */
export const WideActionNarrow: Story = {
  args: { status: 'warning', emphasis: 'low', title: 'Sin conexión', children: 'No se pudo cargar.', action: <Button variant="tonal">Reintentar</Button> },
  render: (args) => (
    <div style={{ maxInlineSize: 278 }}>
      <Callout {...args} />
    </div>
  ),
};

/** Outlined and text buttons take each status callout's label ink. */
export const StatusActions: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {(['success', 'warning', 'error'] as const).map((status) => (
        <Callout
          key={status}
          status={status}
          title={`${status[0]!.toUpperCase()}${status.slice(1)} message`}
          action={
            <span style={{ display: 'flex', gap: '0.5rem' }}>
              <Button variant="outlined">Retry</Button>
              <Button variant="text">Details</Button>
            </span>
          }
        >
          What happened and what to do next.
        </Callout>
      ))}
    </div>
  ),
};

/** Low emphasis: a pale wash, on-surface words and a status-coloured edge, with a link and buttons in their own ink. */
export const LowEmphasis: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {(['neutral', 'success', 'warning', 'error'] as const).map((status) => (
        <Callout
          key={status}
          status={status}
          emphasis="low"
          title={`A ${status} message`}
          action={
            <span style={{ display: 'flex', gap: '0.5rem' }}>
              <Button variant="outlined">Retry</Button>
              <Button variant="text">Details</Button>
            </span>
          }
        >
          What happened. <Link href="#more">Read more</Link>
        </Callout>
      ))}
    </div>
  ),
};
