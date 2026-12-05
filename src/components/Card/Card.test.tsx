import { render, screen } from '@testing-library/react';
import { useState } from 'react';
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

  describe('include', () => {
    function Included({ start = false, isDisabled = false, onChange = () => {} }: { start?: boolean; isDisabled?: boolean; onChange?: (next: boolean) => void }) {
      const [isIncluded, setIncluded] = useState(start);
      return (
        <Card
          include={{
            isIncluded,
            onIncludedChange: (next) => {
              onChange(next);
              setIncluded(next);
            },
            empty: (
              <>
                <span>Notes</span>
                <span>Not shown yet</span>
              </>
            ),
            addLabel: 'Add Notes',
            removeLabel: 'Remove Notes',
            isDisabled,
          }}
        >
          <p>Rich notes content</p>
        </Card>
      );
    }

    it('shows an empty slot as one button holding the empty content', () => {
      const { container } = render(<Included />);
      expect(screen.getByRole('article')).toHaveAttribute('data-include', 'empty');
      const add = screen.getByRole('button', { name: 'Add Notes' });
      expect(add).toHaveTextContent('NotesNot shown yet');
      expect(screen.queryByText('Rich notes content')).toBeNull();
      expect(container.querySelector('.kit-card__plus')).toHaveAttribute('aria-hidden', 'true');
    });

    it('includes on a press, shows the content and a check badge, and moves focus to the badge', async () => {
      const onChange = vi.fn();
      render(<Included onChange={onChange} />);
      await userEvent.click(screen.getByRole('button', { name: 'Add Notes' }));
      expect(onChange).toHaveBeenCalledWith(true);
      expect(screen.getByRole('article')).toHaveAttribute('data-include', 'included');
      expect(screen.getByText('Rich notes content')).toBeInTheDocument();
      const badge = screen.getByRole('button', { name: 'Remove Notes' });
      expect(badge).toHaveFocus();
      expect(badge.querySelector('[data-mark="check"]')).not.toBeNull();
    });

    it('leaves out again from the badge and returns focus to the empty slot', async () => {
      const onChange = vi.fn();
      render(<Included start onChange={onChange} />);
      await userEvent.click(screen.getByRole('button', { name: 'Remove Notes' }));
      expect(onChange).toHaveBeenCalledWith(false);
      expect(screen.getByRole('button', { name: 'Add Notes' })).toHaveFocus();
    });

    it('moves no focus when the state changes from outside', () => {
      const props = { empty: 'Notes', addLabel: 'Add Notes', removeLabel: 'Remove Notes', onIncludedChange: () => {} };
      const { rerender } = render(<Card include={{ ...props, isIncluded: false }} />);
      rerender(<Card include={{ ...props, isIncluded: true }} />);
      expect(screen.getByRole('button', { name: 'Remove Notes' })).not.toHaveFocus();
    });

    it('disables both buttons and marks the card', async () => {
      const onChange = vi.fn();
      render(<Included isDisabled onChange={onChange} />);
      const add = screen.getByRole('button', { name: 'Add Notes' });
      expect(add).toBeDisabled();
      expect(screen.getByRole('article')).toHaveAttribute('data-disabled', 'true');
      await userEvent.click(add);
      expect(onChange).not.toHaveBeenCalled();
    });

    it('ignores action while include is set', () => {
      render(<Card include={{ isIncluded: false, onIncludedChange: () => {}, empty: 'Notes', addLabel: 'Add Notes', removeLabel: 'Remove Notes' }} action={{ label: 'Open', onPress: () => {} }} />);
      expect(screen.queryByRole('button', { name: 'Open' })).toBeNull();
    });
  });
});
