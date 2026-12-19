import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { useRef } from 'react';
import { Button } from '../Button';
import { LinearProgress } from '../LinearProgress';
import { Disclosure } from './Disclosure';

const docs = `
Details behind a heading (React Aria \`Disclosure\`, \`Heading\`, \`Button slot="trigger"\` and \`DisclosurePanel\`). The heading holds the button, so the page outline keeps it; the title and summary stay readable while closed, and so does \`lead\`.

**Props:** \`title\` (required), \`summary\`, \`lead\`, \`headingLevel\` (2, 3 or 4; default 3), \`children\`, \`className\`, \`isExpanded\`, \`defaultExpanded\`, \`onExpandedChange\`, \`isDisabled\`, \`id\` (the root's DOM id, a stable anchor, and its key in a group), \`triggerRef\` (the trigger button, to move focus to the section on arrival: \`triggerRef.current.focus()\`).

**Classes:** \`kit-disclosure\`, \`kit-disclosure__heading\`, \`kit-disclosure__trigger\`, \`kit-disclosure__text\`, \`kit-disclosure__title\`, \`kit-disclosure__summary\`, \`kit-disclosure__chevron\`, \`kit-disclosure__lead\`, \`kit-disclosure__panel\`.

**State hooks:** root \`[data-expanded]\`, \`[data-disabled]\`, \`[data-focus-visible-within]\`; trigger \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`; panel \`[data-expanded]\`.

**Custom properties:** \`--kit-comp-disclosure-container\`, \`--kit-comp-disclosure-label\`, \`--kit-comp-disclosure-supporting\`, \`--kit-comp-disclosure-shape\`, \`--kit-comp-disclosure-padding-block\`, \`--kit-comp-disclosure-padding-inline\`, \`--kit-comp-disclosure-gap\`, \`--kit-comp-disclosure-title-*\`, \`--kit-comp-disclosure-summary-*\`. Shared: \`--kit-sys-state-disabled-outline-style\`.
`;

const meta = {
  title: 'Components/Disclosure',
  component: Disclosure,
  tags: ['autodocs'],
  args: { title: 'What happens next?', children: <p>We save your answers and show the next step.</p> },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__stack"><Story /></div>],
} satisfies Meta<typeof Disclosure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'What happens next?' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText('We save your answers and show the next step.')).toBeVisible();
  },
};

export const Open: Story = { args: { defaultExpanded: true } };

export const WithSummaryAndLead: Story = {
  args: {
    title: 'The basics',
    summary: '12 of 30 done',
    headingLevel: 2,
    lead: <LinearProgress label="The basics" value={12} maxValue={30} valueText="12 of 30 done" />,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveTextContent('The basics');
    await expect(canvas.getByRole('progressbar', { name: 'The basics' })).toBeVisible();
  },
};

export const Disabled: Story = { args: { isDisabled: true } };

/** A link elsewhere opens the page at this section: `triggerRef` lets the page move focus to its trigger. */
export const FocusOnArrival: Story = {
  render: function Render(args) {
    const triggerRef = useRef<HTMLButtonElement>(null);
    return (
      <>
        <Button variant="tonal" onPress={() => triggerRef.current?.focus()}>
          Go to the section
        </Button>
        <Disclosure {...args} title="Comfort" headingLevel={2} triggerRef={triggerRef} />
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Go to the section' }));
    await expect(canvas.getByRole('button', { name: 'Comfort' })).toHaveFocus();
  },
};
