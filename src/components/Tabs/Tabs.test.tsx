import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TabLinks, Tabs, type TabLink, type TabsProps } from './Tabs';

function Sections(props: Partial<TabsProps>) {
  return (
    <Tabs {...props}>
      <Tabs.List aria-label="Sections">
        <Tabs.Tab id="a">First</Tabs.Tab>
        <Tabs.Tab id="b" count={3}>
          Second
        </Tabs.Tab>
        <Tabs.Tab id="c" isDisabled>
          Third
        </Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel id="a">First panel</Tabs.Panel>
      <Tabs.Panel id="b">Second panel</Tabs.Panel>
      <Tabs.Panel id="c">Third panel</Tabs.Panel>
    </Tabs>
  );
}

describe('Tabs', () => {
  it('renders a named tab list with the variant hook and merges the caller class', () => {
    const { container } = render(<Sections variant="secondary" className="extra" />);
    expect(screen.getByRole('tablist', { name: 'Sections' })).toHaveClass('kit-tabs__list');
    const root = container.querySelector('.kit-tabs');
    expect(root).toHaveClass('extra');
    expect(root).toHaveAttribute('data-variant', 'secondary');
  });

  it('defaults to the primary variant and the first tab', () => {
    const { container } = render(<Sections />);
    expect(container.querySelector('.kit-tabs')).toHaveAttribute('data-variant', 'primary');
    expect(screen.getByRole('tab', { name: 'First' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('First panel');
  });

  it('reads the count as part of the tab name', () => {
    render(<Sections />);
    const tab = screen.getByRole('tab', { name: 'Second 3' });
    expect(tab.querySelector('.kit-tabs__count')).toHaveTextContent('3');
  });

  it('moves with the arrow keys, shows the panel and reports the id', async () => {
    const onSelectionChange = vi.fn();
    const user = userEvent.setup();
    render(<Sections onSelectionChange={onSelectionChange} />);
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(onSelectionChange).toHaveBeenLastCalledWith('b');
    expect(screen.getByRole('tab', { name: 'Second 3' })).toHaveAttribute('data-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Second panel');
  });

  it('skips a disabled tab', async () => {
    const user = userEvent.setup();
    render(<Sections defaultSelectedKey="b" />);
    await user.click(screen.getByRole('tab', { name: 'Third' }));
    expect(screen.getByRole('tab', { name: 'Third' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Second panel');
  });
});

const items: TabLink[] = [
  { id: 'waiting', label: 'Waiting', href: '#waiting', count: 3 },
  { id: 'done', label: 'Done', href: '#done' },
];

describe('TabLinks', () => {
  it('is a named navigation landmark of links with the current one marked', () => {
    render(<TabLinks label="Queue" variant="secondary" items={items} current="done" className="extra" />);
    const nav = screen.getByRole('navigation', { name: 'Queue' });
    expect(nav).toHaveClass('kit-tabs', 'kit-tab-links', 'extra');
    expect(nav).toHaveAttribute('data-variant', 'secondary');
    const done = screen.getByRole('link', { name: 'Done' });
    expect(done).toHaveAttribute('aria-current', 'page');
    expect(done).toHaveAttribute('data-current', 'true');
    expect(done).toHaveAttribute('href', '#done');
    expect(screen.getByRole('link', { name: 'Waiting 3' })).not.toHaveAttribute('aria-current');
  });

  it('routes a plain press through onNavigate', async () => {
    const onNavigate = vi.fn();
    render(<TabLinks label="Queue" items={items} current="done" onNavigate={onNavigate} />);
    await userEvent.click(screen.getByRole('link', { name: 'Waiting 3' }));
    expect(onNavigate).toHaveBeenCalledWith('waiting');
  });

  it('leaves modified clicks to the browser', async () => {
    const onNavigate = vi.fn();
    const user = userEvent.setup();
    render(<TabLinks label="Queue" items={items} current="done" onNavigate={onNavigate} />);
    await user.keyboard('{Meta>}');
    await user.click(screen.getByRole('link', { name: 'Waiting 3' }));
    await user.keyboard('{/Meta}');
    expect(onNavigate).not.toHaveBeenCalled();
  });
});

describe('TabLinks badges and overflow hints', () => {
  const items: TabLink[] = [
    { id: 'today', label: 'Today', href: '#today' },
    { id: 'week', label: 'Week', href: '#week', badge: { label: '2 need you', count: 2, status: 'error' } },
    { id: 'posts', label: 'Posts', href: '#posts', count: 3, badge: { label: 'new' } },
  ];

  it('reads a badge label after the name, shows its tone with a glyph, and puts it in place of the count', () => {
    const { container } = render(<TabLinks label="Main" items={items} current="today" />);
    expect(screen.getByRole('link', { name: 'Week, 2 need you' })).toBeInTheDocument();
    const posts = screen.getByRole('link', { name: 'Posts, new' });
    expect(posts.querySelector('.kit-tabs__count')).toBeNull();
    const badges = [...container.querySelectorAll('.kit-tabs__badge')];
    expect(badges.map((badge) => [badge.getAttribute('data-status'), badge.hasAttribute('data-dot'), badge.textContent])).toEqual([
      ['error', false, '2'],
      ['neutral', true, ''],
    ]);
    expect(badges[0]!.querySelector('.kit-tabs__badge-glyph')).not.toBeNull();
  });

  it('keeps the scroll buttons out of the tab order and the accessibility tree, and drops them with overflowHint none', () => {
    const { container, rerender } = render(<TabLinks label="Main" items={items} current="today" />);
    const buttons = [...container.querySelectorAll('.kit-tab-links__scroll')];
    expect(buttons).toHaveLength(2);
    for (const button of buttons) {
      expect(button).toHaveAttribute('tabindex', '-1');
      expect(button).toHaveAttribute('aria-hidden', 'true');
    }
    expect(screen.queryByRole('button')).toBeNull();
    rerender(<TabLinks label="Main" items={items} current="today" overflowHint="none" />);
    expect(container.querySelector('.kit-tab-links__scroll')).toBeNull();
  });
});
