import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { TextField } from '../TextField';
import { Sheet } from './Sheet';

function Editor({ onSave }: { onSave?: () => void }) {
  return (
    <Sheet.Trigger>
      <Button>Edit item</Button>
      <Sheet
        title="Edit item"
        className="extra"
        closeAction={<IconButton slot="close" icon={<span />} label="Close" />}
        actions={
          <>
            <Button variant="text" slot="close">
              Cancel
            </Button>
            <Button slot="close" onPress={onSave}>
              Save
            </Button>
          </>
        }
      >
        <TextField label="Name" />
        <TextField label="Notes" />
      </Sheet>
    </Sheet.Trigger>
  );
}

describe('Sheet', () => {
  it('opens from its trigger, named by its title, with focus inside', async () => {
    render(<Editor />);
    await userEvent.click(screen.getByRole('button', { name: 'Edit item' }));
    const sheet = await screen.findByRole('dialog', { name: 'Edit item' });
    expect(sheet).toContainElement(document.activeElement as HTMLElement);
    expect(sheet.closest('.kit-sheet')).toHaveClass('extra');
  });

  it('puts the header first, then the body, then the action row', async () => {
    render(<Editor />);
    await userEvent.click(screen.getByRole('button', { name: 'Edit item' }));
    const sheet = await screen.findByRole('dialog');
    const parts = [...sheet.children].map((part) => part.className);
    expect(parts).toEqual(['kit-sheet__header', 'kit-sheet__content', 'kit-sheet__actions']);
    expect(sheet.querySelector('.kit-sheet__content')).toContainElement(screen.getByRole('textbox', { name: 'Name' }));
  });

  it('puts a pinned block between the header and the body, and marks a full sheet', async () => {
    render(
      <Sheet title="Pick" size="full" pinned={<TextField label="Search" />} defaultOpen>
        <p>Body</p>
      </Sheet>,
    );
    const sheet = await screen.findByRole('dialog', { name: 'Pick' });
    expect([...sheet.children].map((part) => part.className)).toEqual(['kit-sheet__header', 'kit-sheet__pinned', 'kit-sheet__content']);
    expect(sheet.querySelector('.kit-sheet__pinned')).toContainElement(screen.getByRole('textbox', { name: 'Search' }));
    expect(sheet.closest('.kit-sheet')).toHaveAttribute('data-size', 'full');
  });

  it('writes no size hook by default', async () => {
    render(<Sheet title="Pick" defaultOpen />);
    const sheet = await screen.findByRole('dialog', { name: 'Pick' });
    expect(sheet.closest('.kit-sheet')).not.toHaveAttribute('data-size');
  });

  it('closes from the header close action and restores focus', async () => {
    const user = userEvent.setup();
    render(<Editor />);
    const trigger = screen.getByRole('button', { name: 'Edit item' });
    await user.click(trigger);
    await user.click(await screen.findByRole('button', { name: 'Close' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('runs and closes from an action', async () => {
    const onSave = vi.fn();
    const user = userEvent.setup();
    render(<Editor onSave={onSave} />);
    await user.click(screen.getByRole('button', { name: 'Edit item' }));
    await user.click(await screen.findByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    render(<Editor />);
    await user.click(screen.getByRole('button', { name: 'Edit item' }));
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('stays open on Escape when keyboard dismissal is off', async () => {
    const user = userEvent.setup();
    render(<Sheet isOpen isKeyboardDismissDisabled title="Notice" />);
    await screen.findByRole('dialog');
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog', { name: 'Notice' })).toBeInTheDocument();
  });

  it('keeps focus inside while open', async () => {
    const user = userEvent.setup();
    render(<Editor />);
    await user.click(screen.getByRole('button', { name: 'Edit item' }));
    const sheet = await screen.findByRole('dialog');
    for (let i = 0; i < 6; i += 1) {
      await user.tab();
      expect(sheet).toContainElement(document.activeElement as HTMLElement);
    }
  });

  it('renders without a close action or an action row', async () => {
    render(<Sheet isOpen title="Details">Body</Sheet>);
    const sheet = await screen.findByRole('dialog', { name: 'Details' });
    expect(sheet.querySelector('.kit-sheet__close')).toBeNull();
    expect(sheet.querySelector('.kit-sheet__actions')).toBeNull();
  });

  it('mounted open inside a theme boundary, portals there and leaves the app reachable', async () => {
    render(
      <div data-testid="app" data-mode="dark">
        <Sheet isOpen title="Notice" />
      </div>,
    );
    const sheet = await screen.findByRole('dialog', { name: 'Notice' });
    const app = screen.getByTestId('app');
    expect(app).toContainElement(sheet);
    expect(app.closest('[aria-hidden="true"]')).toBeNull();
  });

  it('viewport: marks the sheet and puts header actions between the title and the close action (#190)', async () => {
    render(
      <Sheet
        title="Page 27"
        size="viewport"
        defaultOpen
        headerActions={
          <>
            <IconButton icon={<span />} label="Zoom out" />
            <IconButton icon={<span />} label="Zoom in" />
            <Button variant="tonal">Fit width</Button>
          </>
        }
        closeAction={<IconButton slot="close" icon={<span />} label="Close" />}
      >
        <p>Page</p>
      </Sheet>,
    );
    const sheet = await screen.findByRole('dialog', { name: 'Page 27' });
    expect(sheet.closest('.kit-sheet')).toHaveAttribute('data-size', 'viewport');
    const header = sheet.querySelector('.kit-sheet__header')!;
    expect([...header.children].map((part) => part.className)).toEqual(['kit-sheet__title', 'kit-sheet__header-actions', 'kit-sheet__close']);
    const buttons = [...header.querySelectorAll('button')].map((button) => button.getAttribute('aria-label') ?? button.textContent);
    expect(buttons).toEqual(['Zoom out', 'Zoom in', 'Fit width', 'Close']);
    expect(sheet.querySelector('.kit-sheet__content')).toHaveAttribute('tabindex', '0');
  });

  it('viewport: Escape closes it and focus returns to its trigger', async () => {
    render(
      <Sheet.Trigger>
        <Button>Open page</Button>
        <Sheet title="Page 27" size="viewport" headerActions={<Button variant="tonal">Fit width</Button>}>
          <p>Page</p>
        </Sheet>
      </Sheet.Trigger>,
    );
    const user = userEvent.setup();
    const trigger = screen.getByRole('button', { name: 'Open page' });
    await user.click(trigger);
    await screen.findByRole('dialog', { name: 'Page 27' });
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('a default sheet writes no size hook and no header actions box', async () => {
    render(
      <Sheet title="Plain" defaultOpen>
        <p>Body</p>
      </Sheet>,
    );
    const sheet = await screen.findByRole('dialog', { name: 'Plain' });
    expect(sheet.closest('.kit-sheet')).not.toHaveAttribute('data-size');
    expect(sheet.querySelector('.kit-sheet__header-actions')).toBeNull();
    expect(sheet.querySelector('.kit-sheet__content')).not.toHaveAttribute('tabindex');
  });
});
