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
});
