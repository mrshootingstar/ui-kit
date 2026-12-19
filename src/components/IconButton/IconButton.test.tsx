import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from './IconButton';

const icon = <svg data-testid="icon" />;

describe('IconButton', () => {
  it('uses the label as its accessible name and hides the icon', () => {
    render(<IconButton icon={icon} label="Close" className="extra" />);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveClass('kit-icon-button', 'extra');
    expect(button).toHaveAttribute('data-variant', 'standard');
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('exposes the tonal variant as a data hook', () => {
    render(<IconButton icon={icon} label="Close" variant="tonal" />);
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', 'tonal');
  });

  it('presses from pointer and keyboard', async () => {
    const onPress = vi.fn();
    const user = userEvent.setup();
    render(<IconButton icon={icon} label="Close" onPress={onPress} />);
    await user.click(screen.getByRole('button'));
    await user.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it('shows the label as a tooltip on keyboard focus', async () => {
    const user = userEvent.setup();
    render(<IconButton icon={icon} label="Close" />);
    await user.tab();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Close');
  });

  it('portals the tooltip into the nearest theme boundary so scoped tokens carry', async () => {
    const user = userEvent.setup();
    render(
      <div data-theme="plain" data-mode="dark" data-testid="boundary">
        <IconButton icon={icon} label="Close" />
      </div>,
    );
    await user.tab();
    const tooltip = await screen.findByRole('tooltip');
    expect(screen.getByTestId('boundary')).toContainElement(tooltip);
  });

  it('forwards its ref to the button', () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(<IconButton icon={icon} label="Close" ref={ref} />);
    expect(ref.current).toBe(screen.getByRole('button'));
  });

  it('does not press when disabled or pending', async () => {
    const onPress = vi.fn();
    render(
      <>
        <IconButton icon={icon} label="Disabled" onPress={onPress} isDisabled />
        <IconButton icon={icon} label="Pending" onPress={onPress} isPending />
      </>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Disabled' }));
    await userEvent.click(screen.getByRole('button', { name: /Pending/ }));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /Pending/ })).toHaveAttribute('data-pending', 'true');
  });

  it('renders a link with the same look, name and tooltip when href is set', async () => {
    const user = userEvent.setup();
    render(<IconButton icon={icon} label="Settings" href="/settings" target="_blank" variant="tonal" className="extra" />);
    const link = screen.getByRole('link', { name: 'Settings' });
    expect(link).toHaveAttribute('href', '/settings');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveClass('kit-icon-button', 'extra');
    expect(link).toHaveAttribute('data-variant', 'tonal');
    expect(screen.queryByRole('button')).toBeNull();
    await user.tab();
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Settings');
  });

  it('forwards its ref to the link in the link form', () => {
    const ref = { current: null as HTMLAnchorElement | null };
    render(<IconButton icon={icon} label="Settings" href="/settings" ref={ref} />);
    expect(ref.current).toBe(screen.getByRole('link'));
  });

  it.each(['filled', 'outlined'] as const)('takes the %s variant', (variant) => {
    render(<IconButton icon={<svg />} label="Copy" variant={variant} />);
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveAttribute('data-variant', variant);
  });

  it('draws a count badge hidden from assistive technology, capped at its max, none for 0 (#195)', () => {
    render(
      <>
        <IconButton icon={icon} label="Notifications, 3 unread" badge={3} />
        <IconButton icon={icon} label="Notifications, 120 unread" badge={120} />
        <IconButton icon={icon} label="Notifications, 64 unread" badge={64} badgeMax={50} />
        <IconButton icon={icon} label="Notifications" badge={0} />
        <IconButton icon={icon} label="Inbox, 2 unread" href="#inbox" badge={2} />
      </>,
    );
    const badgeOf = (name: string) => screen.getByRole(name.startsWith('Inbox') ? 'link' : 'button', { name }).querySelector('.kit-icon-button__badge');
    expect(badgeOf('Notifications, 3 unread')).toHaveTextContent(/^3$/);
    expect(badgeOf('Notifications, 3 unread')).toHaveAttribute('aria-hidden', 'true');
    expect(badgeOf('Notifications, 120 unread')).toHaveTextContent(/^99\+$/);
    expect(badgeOf('Notifications, 64 unread')).toHaveTextContent(/^50\+$/);
    expect(badgeOf('Notifications')).toBeNull();
    expect(badgeOf('Inbox, 2 unread')).toHaveTextContent(/^2$/);
  });

  it('is a toggle with isSelected: aria-pressed and a selected data hook, neither when left out (#193)', () => {
    render(
      <>
        <IconButton icon={<span />} label="Bold" isSelected />
        <IconButton icon={<span />} label="Italic" isSelected={false} />
        <IconButton icon={<span />} label="Undo" />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('data-selected', 'true');
    expect(screen.getByRole('button', { name: 'Italic' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Italic' })).not.toHaveAttribute('data-selected');
    expect(screen.getByRole('button', { name: 'Undo' })).not.toHaveAttribute('aria-pressed');
  });

  it('keeps a plain aria-pressed working when isSelected is left out', () => {
    render(<IconButton icon={<span />} label="Show password" aria-pressed />);
    expect(screen.getByRole('button', { name: 'Show password' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('rejects isSelected on the link form in its types', () => {
    // @ts-expect-error a link is never a toggle
    const link = () => <IconButton icon={<span />} label="Help" href="/help" isSelected />;
    expect(link).toBeTypeOf('function');
  });
});

