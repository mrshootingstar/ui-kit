import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button';
import { Dialog } from './Dialog';

const docs = `
A modal task or confirmation (React Aria \`ModalOverlay\`, \`Modal\`, \`Dialog\` and \`Heading\`). Focus moves in, stays inside and returns to the trigger; Escape closes it unless \`isKeyboardDismissDisabled\`. A press outside closes a \`dialog\` but not an \`alertdialog\` (override with \`isDismissable\`). A kit \`Button\` with \`slot="close"\` closes it. Open it with \`isOpen\` and \`onOpenChange\`, or put it after its trigger in \`Dialog.Trigger\`. It portals into the theme boundary it is placed in.\n\n**Scrolling:** in a window at least 30rem tall the title and actions stay in view and only the content scrolls, with a divider (\`--kit-comp-dialog-divider\`, \`-divider-width\`) at each edge that has content scrolled past it. A shorter window, such as a phone at 200% text, scrolls the whole dialog.

**Props:** \`title\` (required), \`actions\` (required), \`role\` (\`dialog\` | \`alertdialog\`), \`description\` (the message under the title, tied to the dialog with \`aria-describedby\` so it is read on open; an \`alertdialog\` should have one), \`children\`, \`className\`, \`isOpen\`, \`defaultOpen\`, \`onOpenChange\`, \`isDismissable\`, \`isKeyboardDismissDisabled\`.

**Classes:** \`kit-dialog__anchor\`, \`kit-dialog__scrim\`, \`kit-dialog\`, \`kit-dialog__surface\`, \`kit-dialog__title\`, \`kit-dialog__description\`, \`kit-dialog__content\`, \`kit-dialog__actions\`.

**State hooks:** scrim and dialog \`[data-entering]\`, \`[data-exiting]\`.

**Custom properties:** \`--kit-comp-dialog-container\`, \`--kit-comp-dialog-title\`, \`--kit-comp-dialog-supporting\`, \`--kit-comp-dialog-scrim\`, \`--kit-comp-dialog-scrim-opacity\`, \`--kit-comp-dialog-elevation\`, \`--kit-comp-dialog-shape\`, \`--kit-comp-dialog-layer\`, \`--kit-comp-dialog-max-width\`, \`--kit-comp-dialog-margin\`, \`--kit-comp-dialog-padding\`, \`--kit-comp-dialog-gap\`, \`--kit-comp-dialog-actions-gap\`, \`--kit-comp-dialog-title-*\`, \`--kit-comp-dialog-supporting-*\`.
`;

const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  args: {
    title: 'Discard changes?',
    children: 'Your edits on this page will be lost.',
    actions: (
      <>
        <Button variant="text" slot="close">
          Keep editing
        </Button>
        <Button variant="danger" slot="close">
          Discard
        </Button>
      </>
    ),
  },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithTrigger: Story = {
  render: (args) => (
    <Dialog.Trigger>
      <Button variant="tonal">Discard changes</Button>
      <Dialog {...args} />
    </Dialog.Trigger>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Discard changes' });
    await userEvent.click(trigger);
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole('dialog', { name: 'Discard changes?' });
    await expect(dialog).toBeVisible();
    await userEvent.click(body.getByRole('button', { name: 'Keep editing' }));
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Open: Story = { args: { defaultOpen: true } };

/** Long words and labels; the visual suite opens it at phone width with 200% text, where it must stay inside the window. */
export const LongContent: Story = {
  args: {
    defaultOpen: true,
    title: 'Release the reservation PLANT-REFERENCE-0123456789?',
    children: 'Reference PLANT-REFERENCE-0123456789-ABCDEFGHIJKLMNOP will be released for everyone.',
    actions: (
      <>
        <Button variant="text" slot="close">
          Keep the reservation
        </Button>
        <Button variant="danger" slot="close">
          Release reservation
        </Button>
      </>
    ),
  },
};

/** Content taller than a phone: the title and the actions stay in view while the content scrolls. */
export const TallContent: Story = {
  args: {
    defaultOpen: true,
    title: 'Edit the caption',
    children: (
      <>
        {Array.from({ length: 14 }, (_, index) => (
          <p key={index}>Paragraph {index + 1} of a caption long enough to run past the bottom of a phone screen.</p>
        ))}
      </>
    ),
    actions: (
      <>
        <Button variant="text" slot="close">
          Cancel
        </Button>
        <Button variant="filled" slot="close">
          Save caption
        </Button>
      </>
    ),
  },
};

export const AlertDialog: Story = {
  args: { defaultOpen: true, role: 'alertdialog', title: 'Delete this list?', description: 'This cannot be undone.', children: undefined },
  play: async ({ canvasElement }) => {
    const dialog = await within(canvasElement.ownerDocument.body).findByRole('alertdialog', { name: 'Delete this list?' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleDescription('This cannot be undone.');
  },
};
