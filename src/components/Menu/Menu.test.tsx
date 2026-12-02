import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../Button';
import { Menu } from './Menu';

function Actions(props: Partial<Parameters<typeof Menu>[0]>) {
  return (
    <Menu aria-label="Actions" trigger={<Button>Actions</Button>} className="extra" {...props}>
      <Menu.Section title="Edit">
        <Menu.Item id="rename" shortcut="F2">
          Rename
        </Menu.Item>
        <Menu.Item id="copy">Duplicate</Menu.Item>
      </Menu.Section>
      <Menu.Section title="Danger">
        <Menu.Item id="delete" isDisabled>
          Delete
        </Menu.Item>
      </Menu.Section>
    </Menu>
  );
}

describe('Menu', () => {
  it('opens from its trigger with the first item focused', async () => {
    const user = userEvent.setup();
    render(<Actions />);
    await user.tab();
    await user.keyboard('{Enter}');
    const menu = await screen.findByRole('menu', { name: 'Actions' });
    expect(menu).toHaveClass('kit-menu', 'extra');
    expect(screen.getByRole('menuitem', { name: /Rename/ })).toHaveFocus();
  });

  it('runs an item and closes, returning focus to the trigger', async () => {
    const onAction = vi.fn();
    const user = userEvent.setup();
    render(<Actions onAction={onAction} />);
    const trigger = screen.getByRole('button', { name: 'Actions' });
    await user.click(trigger);
    await user.click(await screen.findByRole('menuitem', { name: /Duplicate/ }));
    expect(onAction).toHaveBeenCalledOnce();
    expect(onAction.mock.calls[0]?.[0]).toBe('copy');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    render(<Actions />);
    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await screen.findByRole('menu');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });

  it('names sections by their titles and skips disabled items', async () => {
    const onAction = vi.fn();
    render(<Actions defaultOpen onAction={onAction} />);
    expect(await screen.findByRole('group', { name: 'Edit' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: /Delete/ }));
    expect(onAction).not.toHaveBeenCalled();
  });

  it('shows the shortcut', async () => {
    render(<Actions defaultOpen />);
    expect(await screen.findByText('F2')).toHaveClass('kit-menu__shortcut');
  });

  it('reports every enabled item when Ctrl+A selects all in a multiple-selection menu', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(<Actions defaultOpen selectionMode="multiple" selectedKeys={[]} onSelectionChange={onSelectionChange} />);
    await screen.findByRole('menu');
    await user.keyboard('{Control>}a{/Control}');
    expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(['rename', 'copy']));
  });

  it('marks checked items with a check mark', async () => {
    render(<Actions defaultOpen selectionMode="single" defaultSelectedKeys={['copy']} />);
    const item = await screen.findByRole('menuitemradio', { name: /Duplicate/ });
    expect(item).toHaveAttribute('aria-checked', 'true');
    expect(item.querySelector('[data-mark="check"]')).not.toBeNull();
  });
});
