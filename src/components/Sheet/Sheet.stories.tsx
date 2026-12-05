import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { TextArea, TextField } from '../TextField';
import { Sheet } from './Sheet';

const docs = `
A modal sheet (React Aria \`ModalOverlay\`, \`Modal\`, \`Dialog\` and \`Heading\`): a bottom sheet across a narrow window, and a side sheet at the inline end of a window at least 600px wide, with the screen behind still visible. A header holds the title and an optional close action; the body scrolls; an optional action row stays pinned at the bottom, its last action (the primary one) at the far end. Focus moves in, stays inside and returns to the trigger; Escape closes it unless \`isKeyboardDismissDisabled\`, and a press on the scrim closes it unless \`isDismissable={false}\`. A kit \`Button\` or \`IconButton\` with \`slot="close"\` closes it. Confirming unsaved changes is the caller's job: control it with \`isOpen\` and \`onOpenChange\`. It portals into the theme boundary it is placed in. At 200% text it stays inside the window and never scrolls sideways.

**Props:** \`title\` (required), \`closeAction\`, \`actions\`, \`children\`, \`className\`, \`isOpen\`, \`defaultOpen\`, \`onOpenChange\`, \`isDismissable\` (default \`true\`), \`isKeyboardDismissDisabled\`, \`ref\` (the scrim). \`Sheet.Trigger\` pairs it with its button.

**Classes:** \`kit-sheet__anchor\`, \`kit-sheet__scrim\`, \`kit-sheet\`, \`kit-sheet__surface\`, \`kit-sheet__header\`, \`kit-sheet__title\`, \`kit-sheet__close\`, \`kit-sheet__content\`, \`kit-sheet__actions\`.

**State hooks:** scrim and sheet \`[data-entering]\`, \`[data-exiting]\`.

**Custom properties:** \`--kit-comp-sheet-container\`, \`--kit-comp-sheet-title\`, \`--kit-comp-sheet-supporting\`, \`--kit-comp-sheet-divider\`, \`--kit-comp-sheet-divider-width\`, \`--kit-comp-sheet-scrim\`, \`--kit-comp-sheet-scrim-opacity\`, \`--kit-comp-sheet-elevation\`, \`--kit-comp-sheet-shape\`, \`--kit-comp-sheet-layer\`, \`--kit-comp-sheet-side-width\` (side sheet), \`--kit-comp-sheet-bottom-offset\` (space above a bottom sheet; \`0\` lets it reach the full height), \`--kit-comp-sheet-padding\`, \`--kit-comp-sheet-close-padding\`, \`--kit-comp-sheet-gap\`, \`--kit-comp-sheet-header-gap\`, \`--kit-comp-sheet-actions-gap\`, \`--kit-comp-sheet-title-*\`, \`--kit-comp-sheet-supporting-*\`.

**Full and pinned:** \`size="full"\` fills a narrow window from top to bottom with no corners (token \`--kit-comp-sheet-full-shape\`); a wider window keeps the full-height side sheet. \`pinned\` is a block under the title, such as a search field or a row of actions, that stays while the body scrolls (class \`kit-sheet__pinned\`). Hook \`[data-size]\` on \`kit-sheet\`.
`;

const fields = (
  <div className="kit-showcase__stack">
    <TextField label="Name" defaultValue="Placeholder item" />
    <TextField label="Reference" />
    <TextArea label="Notes" />
  </div>
);

const meta = {
  title: 'Components/Sheet',
  component: Sheet,
  tags: ['autodocs'],
  args: {
    title: 'Edit item',
    closeAction: <IconButton slot="close" icon={<Icon name="close" />} label="Close" />,
    children: fields,
    actions: (
      <>
        <Button variant="text" slot="close">
          Cancel
        </Button>
        <Button slot="close">Save</Button>
      </>
    ),
  },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithTrigger: Story = {
  render: (args) => (
    <Sheet.Trigger>
      <Button variant="tonal">Edit item</Button>
      <Sheet {...args} />
    </Sheet.Trigger>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Edit item' });
    await userEvent.click(trigger);
    const body = within(canvasElement.ownerDocument.body);
    const sheet = await body.findByRole('dialog', { name: 'Edit item' });
    await expect(sheet).toBeVisible();
    await userEvent.click(body.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Open: Story = { args: { defaultOpen: true } };

export const WithoutActions: Story = {
  args: { defaultOpen: true, title: 'Details', actions: undefined, children: <p>Read-only details about the placeholder item.</p> },
};

/** Two text actions at the start and the primary action at the end. */
export const SeveralActions: Story = {
  args: {
    defaultOpen: true,
    actions: (
      <>
        <Button variant="text" slot="close">
          Cancel
        </Button>
        <Button variant="text">Reset</Button>
        <Button slot="close">Save</Button>
      </>
    ),
  },
};

/** Long words and labels; the visual suite opens it at phone width with 200% text, where it must stay inside the window. */
export const LongContent: Story = {
  args: {
    defaultOpen: true,
    title: 'Edit the reservation PLANT-REFERENCE-0123456789-ABCDEFGHIJKLMNOP',
    children: (
      <div className="kit-showcase__stack">
        <p>Reference PLANT-REFERENCE-0123456789-ABCDEFGHIJKLMNOP stays reserved until saved.</p>
        {fields}
        <TextField label="Another field" />
        <TextField label="One more field" />
      </div>
    ),
    actions: (
      <>
        <Button variant="text" slot="close">
          Discard every change
        </Button>
        <Button slot="close">Save the reservation</Button>
      </>
    ),
  },
};

/** The whole phone window, with a search field pinned under the title while the long body scrolls. */
export const FullWithPinned: Story = {
  args: {
    defaultOpen: true,
    size: 'full',
    title: 'Pick from library',
    pinned: <TextField label="Search" />,
    children: (
      <div className="kit-showcase__stack">
        {Array.from({ length: 14 }, (_, index) => (
          <p key={index}>Library item {index + 1}</p>
        ))}
      </div>
    ),
  },
};
