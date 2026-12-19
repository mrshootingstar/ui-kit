import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../Button';
import { Dialog } from './Dialog';

function Confirm({ role, onDiscard }: { role?: 'dialog' | 'alertdialog'; onDiscard?: () => void }) {
  return (
    <Dialog.Trigger>
      <Button>Open</Button>
      <Dialog
        title="Discard changes?"
        role={role}
        className="extra"
        actions={
          <>
            <Button slot="close">Keep editing</Button>
            <Button variant="danger" slot="close" onPress={onDiscard}>
              Discard
            </Button>
          </>
        }
      >
        Your edits will be lost.
      </Dialog>
    </Dialog.Trigger>
  );
}

describe('Dialog', () => {
  it('opens from its trigger, named by its title, with focus inside', async () => {
    render(<Confirm />);
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = await screen.findByRole('dialog', { name: 'Discard changes?' });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(dialog.closest('.kit-dialog')).toHaveClass('extra');
  });

  it('closes from a close-slot button, runs its action and restores focus', async () => {
    const onDiscard = vi.fn();
    const user = userEvent.setup();
    render(<Confirm onDiscard={onDiscard} />);
    const trigger = screen.getByRole('button', { name: 'Open' });
    await user.click(trigger);
    await user.click(await screen.findByRole('button', { name: 'Discard' }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    render(<Confirm />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('keeps focus inside while open', async () => {
    const user = userEvent.setup();
    render(<Confirm />);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    const dialog = await screen.findByRole('dialog');
    for (let i = 0; i < 4; i += 1) {
      await user.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
  });

  it('renders an alert dialog', async () => {
    render(<Confirm role="alertdialog" />);
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(await screen.findByRole('alertdialog', { name: 'Discard changes?' })).toBeInTheDocument();
  });

  it('opens under control', () => {
    const onOpenChange = vi.fn();
    render(<Dialog isOpen onOpenChange={onOpenChange} title="Notice" actions={<Button slot="close">OK</Button>} />);
    expect(screen.getByRole('dialog', { name: 'Notice' })).toBeInTheDocument();
  });

  it('mounted open inside a theme boundary, portals there and leaves the app reachable', async () => {
    render(
      <div data-testid="app" data-mode="dark">
        <Dialog isOpen title="Notice" actions={<Button slot="close">OK</Button>} />
      </div>,
    );
    const dialog = await screen.findByRole('dialog', { name: 'Notice' });
    const app = screen.getByTestId('app');
    expect(app).toContainElement(dialog);
    expect(app.closest('[aria-hidden="true"]')).toBeNull();
  });

  it('ties its description to the dialog with aria-describedby (#194)', async () => {
    render(
      <Dialog
        isOpen
        role="alertdialog"
        title="Delete 3 files?"
        description="Files still in use stay."
        actions={<Button slot="close">Delete</Button>}
      >
        More detail.
      </Dialog>,
    );
    const dialog = await screen.findByRole('alertdialog', { name: 'Delete 3 files?' });
    expect(dialog).toHaveAccessibleDescription('Files still in use stay.');
    expect(dialog.querySelector('.kit-dialog__description')).toHaveTextContent('Files still in use stay.');
  });

  it('has no aria-describedby without a description', async () => {
    render(<Dialog isOpen title="Notice" actions={<Button slot="close">OK</Button>} />);
    const dialog = await screen.findByRole('dialog', { name: 'Notice' });
    expect(dialog).not.toHaveAttribute('aria-describedby');
    expect(dialog.querySelector('.kit-dialog__description')).toBeNull();
  });
});
