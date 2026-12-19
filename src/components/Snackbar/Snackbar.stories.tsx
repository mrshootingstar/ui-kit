import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '../Button';
import { SnackbarHost, useSnackbar, type SnackbarMessage } from './Snackbar';

const docs = `
Brief feedback after an action. Wrap the app once in \`SnackbarHost\` and call \`useSnackbar().show(message)\`; one snackbar shows at a time, and a newer one replaces it. The text sits in a polite status region, so it is announced once and never takes focus. It closes on its one action, on Escape while focused, or when its time runs out (4 to 10 seconds, 6 by default); the time pauses while it is hovered or focused. \`durationMs: null\` keeps it until it is closed and adds a close button. Focus that was inside goes back to where it came from.

**SnackbarHost props:** \`children\`, \`closeLabel\` (the close button's name; default \`Close\`), \`onClose\` (\`(id: string | undefined, reason: SnackbarCloseReason) => void\`, called once when a shown snackbar goes away), \`className\`. The reason is \`'close'\` (its Close button or Escape), \`'action'\` (its action, reported before the action's own \`onPress\` runs), \`'timeout'\`, \`'replace'\` (a newer message took its place, including one shown again to relabel it) or \`'app'\` (\`useSnackbar().close()\`).

**useSnackbar():** \`show({ id?, label, action?: { label, onPress }, durationMs? })\` (\`id\` is yours, reported to \`onClose\`), \`close()\`.

**Classes:** \`kit-snackbar\`, \`kit-snackbar__text\`, \`kit-snackbar__action\`, \`kit-snackbar__close\`.

**State hooks:** \`[data-open]\`.

**Custom properties:** \`--kit-comp-snackbar-container\`, \`--kit-comp-snackbar-label\`, \`--kit-comp-snackbar-action\`, \`--kit-comp-snackbar-close\`, \`--kit-comp-snackbar-elevation\`, \`--kit-comp-snackbar-shape\`, \`--kit-comp-snackbar-layer\`, \`--kit-comp-snackbar-margin\`, \`--kit-comp-snackbar-max-width\`, \`--kit-comp-snackbar-min-height\`, \`--kit-comp-snackbar-padding-inline\`, \`--kit-comp-snackbar-padding-inline-end\`, \`--kit-comp-snackbar-padding-block\`, \`--kit-comp-snackbar-gap\`, \`--kit-comp-snackbar-label-*\`.
`;

function Demo({ message, trigger = 'Save' }: { message: SnackbarMessage; trigger?: string }) {
  const snackbar = useSnackbar();
  return (
    <Button variant="tonal" onPress={() => snackbar.show(message)}>
      {trigger}
    </Button>
  );
}

function Shown({ message }: { message: SnackbarMessage }) {
  return (
    <SnackbarHost>
      <Demo message={message} />
    </SnackbarHost>
  );
}

const meta = {
  title: 'Components/Snackbar',
  component: Shown,
  tags: ['autodocs'],
  args: { message: { label: 'Changes saved' } },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Shown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Changes saved');
  },
};

export const WithAction: Story = {
  args: { message: { label: 'Item deleted', action: { label: 'Undo', onPress: fn() } } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }));
    await expect(args.message.action?.onPress).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(canvas.getByRole('status')).toBeEmptyDOMElement());
  },
};

export const Persistent: Story = {
  args: { message: { label: 'You are offline. Changes will sync later.', durationMs: null } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(canvas.getByRole('button', { name: 'Close' })).toBeVisible();
  },
};
