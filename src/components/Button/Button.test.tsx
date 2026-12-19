import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('renders a filled button by default with the kit class and the caller class', () => {
    render(<Button className="extra">Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveClass('kit-button', 'extra');
    expect(button).toHaveAttribute('data-variant', 'filled');
  });

  it.each(['filled', 'tonal', 'secondary', 'danger', 'outlined', 'text'] as const)('exposes the %s variant as a data hook', (variant) => {
    render(<Button variant={variant}>Save</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-variant', variant);
  });

  it('exposes the default size, and large on request, as a data hook on both forms', () => {
    render(
      <>
        <Button>Save</Button>
        <Button size="large">Book</Button>
        <Button size="large" href="/guide">
          Guide
        </Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-size', 'default');
    expect(screen.getByRole('button', { name: 'Book' })).toHaveAttribute('data-size', 'large');
    expect(screen.getByRole('link', { name: 'Guide' })).toHaveAttribute('data-size', 'large');
  });

  it('calls onPress from pointer, Enter and Space', async () => {
    const onPress = vi.fn();
    const user = userEvent.setup();
    render(<Button onPress={onPress}>Save</Button>);
    await user.tab();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    await user.click(screen.getByRole('button'));
    expect(onPress).toHaveBeenCalledTimes(3);
  });

  it('shows focus-visible only for keyboard focus', async () => {
    const user = userEvent.setup();
    render(<Button>Save</Button>);
    await user.tab();
    expect(screen.getByRole('button')).toHaveAttribute('data-focus-visible', 'true');
  });

  it('does not press when disabled', async () => {
    const onPress = vi.fn();
    render(
      <Button onPress={onPress} isDisabled>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('keeps its name and stays focusable while pending, without pressing', async () => {
    const onPress = vi.fn();
    const user = userEvent.setup();
    render(
      <Button onPress={onPress} isPending>
        Saving
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button).toHaveAttribute('data-pending', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.click(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('renders a link when href is set', () => {
    render(
      <Button href="/guide" variant="tonal">
        Open guide
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Open guide' });
    expect(link).toHaveAttribute('href', '/guide');
    expect(link).toHaveClass('kit-button');
    expect(link).toHaveAttribute('data-variant', 'tonal');
  });

  it('hides icons from assistive technology', () => {
    render(
      <Button iconStart={<svg data-testid="start" />} iconEnd={<svg data-testid="end" />}>
        Add
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
    expect(screen.getByTestId('start').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('end').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('forwards its ref to the DOM element', () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(<Button ref={ref}>Save</Button>);
    expect(ref.current).toBe(screen.getByRole('button'));
  });

  it('forwards aria-current on the action and link forms', () => {
    render(
      <>
        <Button aria-current="page">You</Button>
        <Button href="/you" aria-current="page">
          Profile
        </Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'You' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('aria-current', 'page');
  });

  it('reads aria-description as the accessible description on both forms without changing the name', () => {
    render(
      <>
        <Button aria-description="Your progress and settings">You</Button>
        <Button href="/you" aria-description="Your progress and settings">
          Profile
        </Button>
      </>,
    );
    const button = screen.getByRole('button', { name: 'You' });
    const link = screen.getByRole('link', { name: 'Profile' });
    expect(button).toHaveAccessibleDescription('Your progress and settings');
    expect(link).toHaveAccessibleDescription('Your progress and settings');
    expect(button).not.toHaveAttribute('aria-description');
    for (const text of screen.getAllByText('Your progress and settings')) expect(text).not.toBeVisible();
  });

  it('merges the description after the caller aria-describedby', () => {
    render(
      <>
        <p id="hint">Saves a draft</p>
        <Button aria-describedby="hint" aria-description="Ctrl S">
          Save
        </Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAccessibleDescription('Saves a draft Ctrl S');
  });

  it('has no description without aria-description', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-describedby');
  });

  it('leaves no unnamed pending announcement after it unmounts (#189)', async () => {
    vi.useFakeTimers();
    try {
      const unnamed = () => [...document.querySelectorAll('[data-live-announcer] [role="img"]')].filter((node) =>
        node.getAttribute('aria-labelledby')!.split(' ').some((id) => !document.getElementById(id)),
      );
      const { rerender, unmount } = render(<Button>Save</Button>);
      const button = screen.getByRole('button', { name: 'Save' });
      act(() => button.focus());
      rerender(<Button isPending>Save</Button>);
      const announced = document.querySelector(`[data-live-announcer] [aria-labelledby~="${button.id}"]`);
      expect(announced).not.toBeNull();
      // React Aria adds its first announcement on a page after a delay; one that lands after the unmount goes too.
      const late = announced!.cloneNode() as Element;
      unmount();
      expect(announced!.isConnected).toBe(false);
      document.querySelector('[data-live-announcer] [role="log"]')!.append(late);
      act(() => vi.advanceTimersByTime(200));
      expect(late.isConnected).toBe(false);
      expect(unnamed()).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps forwarding its ref to the button', () => {
    let node: HTMLButtonElement | null = null;
    render(<Button ref={(value) => { node = value; }}>Save</Button>);
    expect(node).toBe(screen.getByRole('button'));
  });
});
