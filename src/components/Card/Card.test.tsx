import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Card } from './Card';

describe('Card', () => {
  it('is an article, filled by default, with the kit and caller classes', () => {
    render(<Card className="extra">Content</Card>);
    const card = screen.getByRole('article');
    expect(card).toHaveClass('kit-card', 'extra');
    expect(card).toHaveAttribute('data-variant', 'filled');
    expect(card).not.toHaveAttribute('data-actionable');
  });

  it('exposes the outlined variant', () => {
    render(<Card variant="outlined">Content</Card>);
    expect(screen.getByRole('article')).toHaveAttribute('data-variant', 'outlined');
  });

  it('has one primary action named by its label', async () => {
    const onPress = vi.fn();
    render(<Card action={{ label: 'Open lesson', onPress }}>Content</Card>);
    expect(screen.getByRole('article')).toHaveAttribute('data-actionable', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Open lesson' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('uses a link for an action with href', () => {
    render(<Card action={{ label: 'Open lesson', href: '/lesson' }}>Content</Card>);
    expect(screen.getByRole('link', { name: 'Open lesson' })).toHaveAttribute('href', '/lesson');
  });

  it('never nests other targets inside its primary action', async () => {
    const onCard = vi.fn();
    const onShare = vi.fn();
    render(
      <Card action={{ label: 'Open lesson', onPress: onCard }}>
        <button type="button" onClick={onShare}>
          Share
        </button>
      </Card>,
    );
    const action = screen.getByRole('button', { name: 'Open lesson' });
    const share = screen.getByRole('button', { name: 'Share' });
    expect(action.contains(share)).toBe(false);
    await userEvent.click(share);
    expect(onShare).toHaveBeenCalledTimes(1);
    expect(onCard).not.toHaveBeenCalled();
  });

  it.each(['secondary', 'tertiary', 'inverse'] as const)('exposes the %s variant', (variant) => {
    render(<Card variant={variant}>Content</Card>);
    expect(screen.getByRole('article')).toHaveAttribute('data-variant', variant);
  });

  it('marks a selected action as pressed, with a check, and keeps an unselected one pressable', async () => {
    const onPress = vi.fn();
    const { rerender, container } = render(<Card action={{ label: 'Reading', onPress, isSelected: false }}>Content</Card>);
    const card = screen.getByRole('article');
    const action = screen.getByRole('button', { name: 'Reading' });
    expect(action).toHaveAttribute('aria-pressed', 'false');
    expect(card).toHaveAttribute('data-selectable', 'true');
    expect(card).not.toHaveAttribute('data-selected');
    expect(container.querySelector('.kit-card__check')).toBeNull();
    await userEvent.click(action);
    expect(onPress).toHaveBeenCalledTimes(1);
    rerender(<Card action={{ label: 'Reading', onPress, isSelected: true }}>Content</Card>);
    expect(action).toHaveAttribute('aria-pressed', 'true');
    expect(card).toHaveAttribute('data-selected', 'true');
    expect(container.querySelector('.kit-card__check')).toHaveAttribute('aria-hidden', 'true');
  });

  it('writes no pressed state or selectable hook for a plain action', () => {
    render(<Card action={{ label: 'Open lesson', onPress: () => {} }}>Content</Card>);
    expect(screen.getByRole('button', { name: 'Open lesson' })).not.toHaveAttribute('aria-pressed');
    expect(screen.getByRole('article')).not.toHaveAttribute('data-selectable');
  });

  it('disables a button action and marks the card', async () => {
    const onPress = vi.fn();
    render(<Card action={{ label: 'Open lesson', onPress, isDisabled: true }}>Content</Card>);
    const action = screen.getByRole('button', { name: 'Open lesson' });
    expect(action).toBeDisabled();
    expect(screen.getByRole('article')).toHaveAttribute('data-disabled', 'true');
    await userEvent.click(action);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('disables a link action as kit link-buttons do', () => {
    render(<Card action={{ label: 'Open lesson', href: '/lesson', isDisabled: true }}>Content</Card>);
    expect(screen.getByRole('link', { name: 'Open lesson' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('article')).toHaveAttribute('data-disabled', 'true');
  });

  it('rejects isSelected on a link action at the type level', () => {
    // @ts-expect-error a link action is never a toggle
    render(<Card action={{ label: 'Open lesson', href: '/lesson', isSelected: true }}>Content</Card>);
  });
});
