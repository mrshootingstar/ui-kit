import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { List, ListFigure, ListItem } from '../List';
import { ExpandableList, ExpandableListItem } from './ExpandableList';

function Rows() {
  return (
    <>
      <ExpandableListItem id="a" leading={<ListFigure>09:00</ListFigure>} label="First" supporting="Room 2" trailing="Done">
        <button type="button">Act on first</button>
      </ExpandableListItem>
      <ExpandableListItem id="b" label="Second" overline="Next" current>
        <button type="button">Act on second</button>
      </ExpandableListItem>
    </>
  );
}

describe('ExpandableList', () => {
  it('is a named list of rows, each holding its disclosure', () => {
    render(
      <ExpandableList label="Today" className="extra">
        <Rows />
      </ExpandableList>,
    );
    const list = screen.getByRole('list', { name: 'Today' });
    expect(list.tagName).toBe('UL');
    expect(list.parentElement).toHaveClass('kit-expandable-list', 'extra');
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toContainElement(screen.getByRole('button', { name: /First/ }));
  });

  it('names the trigger by the whole row text in reading order', () => {
    render(
      <ExpandableList label="Today">
        <Rows />
      </ExpandableList>,
    );
    const first = screen.getByRole('button', { name: /First/ });
    expect(first).toHaveAccessibleName('09:00 First Room 2 Done');
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(first).toHaveAttribute('aria-controls');
    const second = screen.getByRole('button', { name: /Second/ });
    expect(second).toHaveAccessibleName('Next Second');
    expect(second).toHaveAttribute('aria-current', 'true');
    expect(screen.getAllByRole('listitem')[1]).toHaveAttribute('data-current', 'true');
  });

  it('keeps at most one row open', async () => {
    const onExpandedChange = vi.fn();
    const user = userEvent.setup();
    render(
      <ExpandableList label="Today" onExpandedChange={onExpandedChange}>
        <Rows />
      </ExpandableList>,
    );
    const first = screen.getByRole('button', { name: /First/ });
    const second = screen.getByRole('button', { name: /Second/ });
    await user.click(first);
    expect(first).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Act on first' })).toBeVisible();
    await user.click(second);
    expect(second).toHaveAttribute('aria-expanded', 'true');
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'Act on first' })).toBeNull();
    expect(onExpandedChange).toHaveBeenLastCalledWith('b');
    await user.click(second);
    expect(onExpandedChange).toHaveBeenLastCalledWith(null);
  });

  it('opens the default row', () => {
    render(
      <ExpandableList label="Today" defaultExpandedKey="b">
        <Rows />
      </ExpandableList>,
    );
    expect(screen.getByRole('button', { name: /Second/ })).toHaveAttribute('aria-expanded', 'true');
  });

  it('follows expandedKey when controlled', async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    const { rerender } = render(
      <ExpandableList label="Today" expandedKey="a" onExpandedChange={onExpandedChange}>
        <Rows />
      </ExpandableList>,
    );
    const first = screen.getByRole('button', { name: /First/ });
    await user.click(screen.getByRole('button', { name: /Second/ }));
    expect(onExpandedChange).toHaveBeenLastCalledWith('b');
    expect(first).toHaveAttribute('aria-expanded', 'true');
    rerender(
      <ExpandableList label="Today" expandedKey={null} onExpandedChange={onExpandedChange}>
        <Rows />
      </ExpandableList>,
    );
    expect(first).toHaveAttribute('aria-expanded', 'false');

    function Owner() {
      const [open, setOpen] = useState<string | null>(null);
      return (
        <ExpandableList label="Owned" expandedKey={open} onExpandedChange={setOpen}>
          <ExpandableListItem id="x" label="Owned row">
            Body
          </ExpandableListItem>
        </ExpandableList>
      );
    }
    rerender(<Owner />);
    const owned = screen.getByRole('button', { name: /Owned row/ });
    await user.click(owned);
    expect(owned).toHaveAttribute('aria-expanded', 'true');
  });

  it('toggles with Enter and Space and moves focus into the open panel with Tab', async () => {
    const user = userEvent.setup();
    render(
      <ExpandableList label="Today">
        <Rows />
      </ExpandableList>,
    );
    const first = screen.getByRole('button', { name: /First/ });
    await user.tab();
    expect(first).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(first).toHaveAttribute('aria-expanded', 'true');
    await user.tab();
    expect(screen.getByRole('button', { name: 'Act on first' })).toHaveFocus();
    await user.tab({ shift: true });
    await user.keyboard(' ');
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'Act on first' })).toBeNull();
  });
});

describe('ListFigure', () => {
  it('renders short text in the leading slot of a ListItem', () => {
    render(
      <List label="Dates">
        <ListItem leading={<ListFigure className="extra">Mon 4</ListFigure>} label="Planting" />
      </List>,
    );
    const figure = screen.getByText('Mon 4');
    expect(figure).toHaveClass('kit-list-figure', 'extra');
    expect(figure.parentElement).toHaveClass('kit-list-item__leading');
  });

  it('focuses the row through triggerRef', () => {
    const triggerRef = createRef<HTMLButtonElement>();
    render(
      <ExpandableList label="Today">
        <ExpandableListItem id="a" label="Arrival" triggerRef={triggerRef}>Panel</ExpandableListItem>
      </ExpandableList>,
    );
    triggerRef.current?.focus();
    expect(screen.getByRole('button', { name: 'Arrival' })).toHaveFocus();
  });
});
