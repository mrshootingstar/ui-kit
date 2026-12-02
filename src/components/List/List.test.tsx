import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { List, ListItem } from './List';

describe('List', () => {
  it('is a named unordered list by default and an ordered one on request', () => {
    const { rerender } = render(
      <List label="Lessons" className="extra">
        <ListItem label="One" />
      </List>,
    );
    const list = screen.getByRole('list', { name: 'Lessons' });
    expect(list.tagName).toBe('UL');
    expect(list).toHaveClass('kit-list', 'extra');
    rerender(
      <List label="Lessons" ordered>
        <ListItem label="One" />
      </List>,
    );
    expect(screen.getByRole('list').tagName).toBe('OL');
  });
});

describe('ListItem', () => {
  it('shows overline, label, supporting and trailing text in a read-only row', () => {
    render(
      <List label="Lessons">
        <ListItem overline="Part 1" label="Basics" supporting="Seven pages" trailing="3 of 7" />
      </List>,
    );
    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent('Part 1Basics' + 'Seven pages3 of 7');
    expect(item.querySelector('button, a')).toBeNull();
  });

  it('is one action as a whole, named by its label and described by its text', async () => {
    const onPress = vi.fn();
    render(
      <List label="Lessons">
        <ListItem label="Basics" supporting="Seven pages" trailing="3 of 7" action={{ label: 'Basics', onPress }} />
      </List>,
    );
    const action = screen.getByRole('button', { name: 'Basics' });
    expect(action).toHaveAccessibleDescription('Seven pages 3 of 7');
    await userEvent.click(action);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('uses a link for an action with href and marks the current page', () => {
    render(
      <List label="Lessons">
        <ListItem label="Basics" current action={{ label: 'Basics', href: '/basics' }} />
      </List>,
    );
    const link = screen.getByRole('link', { name: 'Basics' });
    expect(link).toHaveAttribute('href', '/basics');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('listitem')).toHaveAttribute('data-current', 'true');
  });

  it('marks a current read-only row', () => {
    render(
      <List label="Lessons">
        <ListItem label="Basics" current />
      </List>,
    );
    expect(screen.getByRole('listitem')).toHaveAttribute('aria-current', 'true');
  });
});
