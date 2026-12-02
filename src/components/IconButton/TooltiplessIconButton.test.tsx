import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TooltiplessIconButton } from './TooltiplessIconButton';

const icon = <svg data-testid="icon" />;

describe('TooltiplessIconButton', () => {
  it('uses the label as its accessible name, with the IconButton look and hooks', () => {
    render(<TooltiplessIconButton icon={icon} label="Menu" variant="tonal" className="extra" />);
    const button = screen.getByRole('button', { name: 'Menu' });
    expect(button).toHaveClass('kit-icon-button', 'extra');
    expect(button).toHaveAttribute('data-variant', 'tonal');
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows no tooltip on keyboard focus or hover, and keeps focus', async () => {
    const user = userEvent.setup();
    render(<TooltiplessIconButton icon={icon} label="Menu" />);
    await user.tab();
    const button = screen.getByRole('button', { name: 'Menu' });
    expect(button).toHaveFocus();
    await user.hover(button);
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(button).not.toHaveAttribute('aria-describedby');
  });

  it('presses from pointer and keyboard, and not when pending', async () => {
    const onPress = vi.fn();
    const user = userEvent.setup();
    const { rerender } = render(<TooltiplessIconButton icon={icon} label="Menu" onPress={onPress} />);
    await user.click(screen.getByRole('button'));
    await user.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(2);
    rerender(<TooltiplessIconButton icon={icon} label="Menu" onPress={onPress} isPending />);
    await user.click(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button')).toHaveAttribute('data-pending', 'true');
  });

  it('forwards its ref to the button, and to the link in the link form', () => {
    const buttonRef = { current: null as HTMLButtonElement | null };
    const linkRef = { current: null as HTMLAnchorElement | null };
    render(
      <>
        <TooltiplessIconButton icon={icon} label="Menu" ref={buttonRef} />
        <TooltiplessIconButton icon={icon} label="Settings" href="/settings" ref={linkRef} />
      </>,
    );
    expect(buttonRef.current).toBe(screen.getByRole('button', { name: 'Menu' }));
    expect(linkRef.current).toBe(screen.getByRole('link', { name: 'Settings' }));
    expect(linkRef.current).toHaveAttribute('href', '/settings');
  });
});
