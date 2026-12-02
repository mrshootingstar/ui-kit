import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Link } from '../Link';
import { useState } from 'react';
import { Card } from './Card';

const docs = `
A group of related content on a surface-container tier (an \`article\`). With \`action\`, one React Aria \`Button\` (or \`Link\`, with \`href\`) covers the whole card as a single target named by the action's label; links and buttons inside the content stay separate targets above it, never nested inside it.

**Variants:** \`filled\` (default) and \`outlined\` on the surface tiers; \`secondary\` and \`tertiary\` on that role's container with its on-container ink; \`inverse\` on the inverse surface with the inverse ink, where kit links and actions inside switch to \`inverse-primary\` through their own custom properties (\`--kit-comp-link-label\`, \`--kit-comp-button-*\`, \`--kit-comp-icon-button-*\`, \`--kit-sys-focus-color\`), never by restyling them.

**Selected and disabled:** \`action.isSelected\` (button actions only; \`href\` with \`isSelected\` is a type error) makes the action a toggle with \`aria-pressed\` and paints the card on the selected container with a check mark, so the choice shows by more than colour. A selectable card keeps room for the mark at all times, so choosing it never reflows the content. \`action.isDisabled\` disables the action (a button is \`disabled\`; a link keeps its \`href\` with \`aria-disabled\`, as kit link-buttons do) and gives the card the disabled fill and a dashed edge; the content keeps its ink so it stays readable.

**Props:** \`variant\` (\`filled\` | \`outlined\` | \`secondary\` | \`tertiary\` | \`inverse\`), \`action\` (\`CardAction\`: \`{ label, onPress, isSelected?, isDisabled? }\` or \`{ label, href, isDisabled? }\`), \`children\`, \`className\`.

**Classes:** \`kit-card\`, \`kit-card__action\`, \`kit-card__check\`, \`kit-card__content\`.

**State hooks:** card \`[data-variant]\`, \`[data-actionable]\`, \`[data-selectable]\`, \`[data-selected]\`, \`[data-disabled]\`; action \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`, \`[aria-pressed]\`.

**Custom properties:** \`--kit-comp-card-filled-container\`, \`--kit-comp-card-outlined-container\`, \`--kit-comp-card-outlined-outline\`, \`--kit-comp-card-outline-width\`, \`--kit-comp-card-label\`, \`--kit-comp-card-{secondary,tertiary,inverse}-container\`, \`--kit-comp-card-{secondary,tertiary,inverse}-label\`, \`--kit-comp-card-inverse-action\`, \`--kit-comp-card-selected-container\`, \`--kit-comp-card-selected-label\`, \`--kit-comp-card-selected-mark\`, \`--kit-comp-card-disabled-container\`, \`--kit-comp-card-disabled-outline\`, \`--kit-comp-card-shape\`, \`--kit-comp-card-padding\`, \`--kit-comp-card-gap\`. Shared: \`--kit-comp-mark-*\`, \`--kit-sys-density-scale\`, \`--kit-sys-focus-*\`, \`--kit-sys-state-*\`.
`;

function Body() {
  return (
    <>
      <h3 className="kit-showcase__card-title">Getting started</h3>
      <p className="kit-showcase__card-text">Five short steps that take about ten minutes.</p>
    </>
  );
}

const meta = {
  title: 'Components/Card',
  component: Card,
  tags: ['autodocs'],
  args: { children: <Body /> },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Filled: Story = {};

export const Outlined: Story = { args: { variant: 'outlined' } };

export const WithAction: Story = {
  args: { action: { label: 'Open getting started', onPress: fn() } },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Open getting started' }));
    await expect(args.action && 'onPress' in args.action ? args.action.onPress : undefined).toHaveBeenCalledTimes(1);
  },
};

export const WithLinkAction: Story = {
  args: { variant: 'outlined', action: { label: 'Open getting started', href: '#start' } },
};

export const ActionWithSiblingTargets: Story = {
  args: {
    action: { label: 'Open getting started', onPress: fn() },
    children: (
      <>
        <Body />
        <div className="kit-showcase__row">
          <Badge label="New" status="success" />
          <Button variant="text">Share</Button>
        </div>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const action = canvas.getByRole('button', { name: 'Open getting started' });
    const share = canvas.getByRole('button', { name: 'Share' });
    await expect(action.contains(share)).toBe(false);
  },
};

function ToneBody({ title }: { title: string }) {
  return (
    <>
      <h3 className="kit-showcase__card-title">{title}</h3>
      <p className="kit-showcase__text">A card that stands apart from the cards around it.</p>
    </>
  );
}

export const Secondary: Story = { args: { variant: 'secondary', children: <ToneBody title="Recovery notice" /> } };

export const Tertiary: Story = { args: { variant: 'tertiary', children: <ToneBody title="Highlight" /> } };

/** Kit links and actions inside read the inverse roles through their own custom properties. */
export const Inverse: Story = {
  args: {
    variant: 'inverse',
    children: (
      <>
        <ToneBody title="Summary" />
        <p className="kit-showcase__text">
          See the <Link href="#details">full details</Link>.
        </p>
        <div className="kit-showcase__row">
          <Button variant="text">Share</Button>
          <Button variant="outlined">Save</Button>
        </div>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('article')).toHaveAttribute('data-variant', 'inverse');
    await expect(canvas.getByRole('link', { name: 'full details' })).toBeInTheDocument();
  },
};

const choices = ['Reading', 'Listening', 'Writing'] as const;

/** A set of selectable cards: the chosen one shows the selected container and a check mark. */
function ChoiceSet() {
  const [chosen, setChosen] = useState<(typeof choices)[number]>('Reading');
  return (
    <div className="kit-showcase__fields">
      {choices.map((choice) => (
        <Card key={choice} action={{ label: choice, onPress: () => setChosen(choice), isSelected: chosen === choice }}>
          <h3 className="kit-showcase__card-title">{choice}</h3>
          <p className="kit-showcase__text">Show only this category.</p>
        </Card>
      ))}
    </div>
  );
}

export const Selectable: Story = {
  render: () => <ChoiceSet />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const reading = canvas.getByRole('button', { name: 'Reading' });
    const writing = canvas.getByRole('button', { name: 'Writing' });
    await expect(reading).toHaveAttribute('aria-pressed', 'true');
    await expect(writing).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(writing);
    await expect(writing).toHaveAttribute('aria-pressed', 'true');
    await expect(reading).toHaveAttribute('aria-pressed', 'false');
    await expect(writing.closest('.kit-card')).toHaveAttribute('data-selected', 'true');
    await expect(reading.closest('.kit-card')).not.toHaveAttribute('data-selected');
  },
};

export const Disabled: Story = {
  args: { action: { label: 'Open getting started', onPress: fn(), isDisabled: true } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const action = canvas.getByRole('button', { name: 'Open getting started' });
    await expect(action).toBeDisabled();
    await expect(canvas.getByRole('article')).toHaveAttribute('data-disabled', 'true');
    await userEvent.click(action);
    await expect(args.action && 'onPress' in args.action ? args.action.onPress : undefined).not.toHaveBeenCalled();
  },
};

export const DisabledLink: Story = {
  args: { variant: 'outlined', action: { label: 'Open getting started', href: '#start', isDisabled: true } },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Open getting started' });
    await expect(link).toHaveAttribute('aria-disabled', 'true');
  },
};
