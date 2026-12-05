import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Menu } from '../Menu';
import { NavigationBar, NavigationRail, type Destination } from './Navigation';

const items: Destination[] = [
  { id: 'home', label: 'Home', icon: <svg data-testid="home-icon" />, href: '#home' },
  { id: 'search', label: 'Search', icon: <svg />, href: '#search' },
];

describe.each([
  ['NavigationBar', NavigationBar, 'bar'],
  ['NavigationRail', NavigationRail, 'rail'],
] as const)('%s', (_name, Navigation, layout) => {
  it('is a named navigation landmark of links with the current one marked', () => {
    render(<Navigation label="Main" items={items} current="search" className="extra" />);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(nav).toHaveClass('kit-navigation', 'extra');
    expect(nav).toHaveAttribute('data-layout', layout);
    expect(screen.getByRole('link', { name: 'Search' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#home');
    expect(screen.getByTestId('home-icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('routes a plain press through onNavigate', async () => {
    const onNavigate = vi.fn();
    render(<Navigation label="Main" items={items} current="home" onNavigate={onNavigate} />);
    await userEvent.click(screen.getByRole('link', { name: 'Search' }));
    expect(onNavigate).toHaveBeenCalledWith('search');
  });

  it('leaves modified clicks to the browser', async () => {
    const onNavigate = vi.fn();
    const user = userEvent.setup();
    render(<Navigation label="Main" items={items} current="home" onNavigate={onNavigate} />);
    const link = screen.getByRole('link', { name: 'Search' });
    await user.keyboard('{Meta>}');
    await user.click(link);
    await user.keyboard('{/Meta}');
    expect(onNavigate).not.toHaveBeenCalled();
  });
});

describe('NavigationRail header', () => {
  it('renders the header above the destinations, inside the landmark and outside the list', () => {
    render(<NavigationRail label="Main" items={items} current="home" header={<button type="button">Menu</button>} />);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    const header = screen.getByRole('button', { name: 'Menu' }).parentElement!;
    expect(header).toHaveClass('kit-navigation__header');
    expect(header.parentElement).toBe(nav);
    expect(header.nextElementSibling).toHaveClass('kit-navigation__list');
    expect(screen.getAllByRole('listitem')).toHaveLength(items.length);
  });

  it('puts the header first in focus order', async () => {
    const user = userEvent.setup();
    render(<NavigationRail label="Main" items={items} current="home" header={<button type="button">Menu</button>} />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus();
  });

  it('draws no header without one', () => {
    const { container } = render(<NavigationRail label="Main" items={items} current="home" />);
    expect(container.querySelector('.kit-navigation__header')).toBeNull();
  });
});

describe('Destination badge', () => {
  const badged: Destination[] = [
    { id: 'messages', label: 'Messages', icon: <svg />, href: '#messages', badge: { count: 4, label: '4 unread' } },
    { id: 'alerts', label: 'Alerts', icon: <svg />, href: '#alerts', badge: { label: 'new' } },
    { id: 'inbox', label: 'Inbox', icon: <svg />, href: '#inbox', badge: { count: 1200, label: '1,200 unread' } },
  ];

  it('joins the badge label into the link name and keeps the visible label', () => {
    render(<NavigationBar label="Main" items={badged} current="alerts" />);
    const link = screen.getByRole('link', { name: 'Messages, 4 unread' });
    expect(link.querySelector('.kit-navigation__label')).toHaveTextContent(/^Messages$/);
    expect(screen.getByRole('link', { name: 'Alerts, new' })).toHaveAttribute('aria-current', 'page');
  });

  it('shows the count, capped, on the hidden indicator, and a dot without one', () => {
    const { container } = render(<NavigationRail label="Main" items={badged} current="messages" />);
    const marks = [...container.querySelectorAll('.kit-navigation__badge')];
    expect(marks.map((mark) => mark.textContent)).toEqual(['4', '', '999+']);
    expect(marks[1]).toHaveAttribute('data-dot');
    for (const mark of marks) expect(mark.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('draws nothing extra without a badge', () => {
    const { container } = render(<NavigationBar label="Main" items={items} current="home" />);
    expect(container.querySelector('.kit-navigation__badge')).toBeNull();
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-label');
  });
});

describe.each([
  ['NavigationBar', NavigationBar],
  ['NavigationRail', NavigationRail],
] as const)('%s footer', (_name, Navigation) => {
  const footer: Destination = { id: 'you', label: 'You', icon: <svg data-testid="you-icon" />, href: '#you' };

  it('draws the footer as a destination inside the landmark and outside the list', () => {
    render(<Navigation label="Main" items={items} current="home" footer={footer} />);
    const nav = screen.getByRole('navigation', { name: 'Main' });
    const link = screen.getByRole('link', { name: 'You' });
    expect(link).toHaveClass('kit-navigation__item');
    expect(link).toHaveAttribute('href', '#you');
    expect(link).not.toHaveAttribute('aria-current');
    expect(link.parentElement).toHaveClass('kit-navigation__footer');
    expect(link.parentElement!.parentElement).toBe(nav);
    expect(screen.getByRole('list')).not.toContainElement(link);
    expect(screen.getAllByRole('listitem')).toHaveLength(items.length);
    expect(screen.getByTestId('you-icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('marks the footer current when current is its id', () => {
    render(<Navigation label="Main" items={items} current="you" footer={footer} />);
    expect(screen.getByRole('link', { name: 'You' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });

  it('routes the footer through onNavigate with its id', async () => {
    const onNavigate = vi.fn();
    render(<Navigation label="Main" items={items} current="home" onNavigate={onNavigate} footer={footer} />);
    await userEvent.click(screen.getByRole('link', { name: 'You' }));
    expect(onNavigate).toHaveBeenCalledWith('you');
  });

  it('comes last in focus order', async () => {
    const user = userEvent.setup();
    render(<Navigation label="Main" items={items} current="home" footer={footer} />);
    for (const name of ['Home', 'Search', 'You']) {
      await user.tab();
      expect(screen.getByRole('link', { name })).toHaveFocus();
    }
  });

  it('joins a badge label into the footer name', () => {
    render(<Navigation label="Main" items={items} current="home" footer={{ ...footer, badge: { label: 'new' } }} />);
    expect(screen.getByRole('link', { name: 'You, new' }).querySelector('.kit-navigation__badge')).toHaveAttribute('data-dot');
  });

  it('draws no footer without one', () => {
    const { container } = render(<Navigation label="Main" items={items} current="home" />);
    expect(container.querySelector('.kit-navigation__footer')).toBeNull();
    expect(screen.getByRole('navigation')).not.toHaveAttribute('style');
  });
});

describe.each([
  ['NavigationBar', NavigationBar],
  ['NavigationRail', NavigationRail],
] as const)('%s footer menu', (_name, Navigation) => {
  const footer: Destination = { id: 'account', label: 'Ada', icon: <svg data-testid="ada-icon" />, href: '#account', description: 'Your account' };
  const menu = (
    <Menu.Section title="ada@example.com">
      <Menu.Item id="sign-out">Sign out</Menu.Item>
    </Menu.Section>
  );

  it('draws the footer as a menu button with the destination look, never current', () => {
    render(<Navigation label="Main" items={items} current="account" footer={footer} footerMenu={menu} />);
    expect(screen.queryByRole('link', { name: 'Ada' })).toBeNull();
    const button = screen.getByRole('button', { name: 'Ada' });
    expect(button).toHaveClass('kit-navigation__item');
    expect(button).toHaveAttribute('aria-haspopup', 'true');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).not.toHaveAttribute('aria-current');
    expect(button).not.toHaveAttribute('data-current');
    expect(button).toHaveAccessibleDescription('Your account');
    expect(button.closest('.kit-navigation__footer')).not.toBeNull();
    expect(screen.getByTestId('ada-icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('opens the menu and runs the chosen id, not onNavigate', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const onFooterAction = vi.fn();
    render(<Navigation label="Main" items={items} current="home" onNavigate={onNavigate} footer={footer} footerMenu={menu} onFooterAction={onFooterAction} />);
    const button = screen.getByRole('button', { name: 'Ada' });
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Sign out' }));
    expect(onFooterAction).toHaveBeenCalledWith('sign-out');
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('joins a badge label into the button name', () => {
    render(<Navigation label="Main" items={items} current="home" footer={{ ...footer, badge: { label: 'new' } }} footerMenu={menu} />);
    expect(screen.getByRole('button', { name: 'Ada, new' })).toBeInTheDocument();
  });
});

describe('NavigationRail with header and footer', () => {
  it('tabs through header, destinations, then footer', async () => {
    const user = userEvent.setup();
    render(
      <NavigationRail label="Main" items={items} current="home" header={<button type="button">Menu</button>} footer={{ id: 'you', label: 'You', icon: <svg />, href: '#you' }} />,
    );
    const order = [screen.getByRole('button', { name: 'Menu' }), ...['Home', 'Search', 'You'].map((name) => screen.getByRole('link', { name }))];
    for (const element of order) {
      await user.tab();
      expect(element).toHaveFocus();
    }
  });
});

describe('Destination description', () => {
  const described: Destination[] = [
    { id: 'home', label: 'Home', icon: <svg />, href: '#home', description: 'Latest activity' },
    { id: 'messages', label: 'Messages', icon: <svg />, href: '#messages', badge: { count: 4, label: '4 unread' }, description: 'Conversations' },
  ];
  const footer: Destination = { id: 'you', label: 'You', icon: <svg />, href: '#you', description: 'Your progress and settings' };

  it('reads the description after the name of an item and the footer, never shown', () => {
    render(<NavigationRail label="Main" items={described} current="you" footer={footer} />);
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAccessibleDescription('Latest activity');
    const you = screen.getByRole('link', { name: 'You' });
    expect(you).toHaveAccessibleDescription('Your progress and settings');
    expect(you).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Your progress and settings')).not.toBeVisible();
  });

  it('keeps the badge in the name and the description out of it', () => {
    render(<NavigationBar label="Main" items={described} current="home" />);
    const messages = screen.getByRole('link', { name: 'Messages, 4 unread' });
    expect(messages).toHaveAccessibleDescription('Conversations');
  });

  it('has no description without one', () => {
    render(<NavigationBar label="Main" items={items} current="home" />);
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-describedby');
  });
});
