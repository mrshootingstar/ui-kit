import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Rating, type RatingProps } from './Rating';

const glyphs = { icon: <svg data-testid="empty" />, selectedIcon: <svg data-testid="full" /> };

function Stars(props: Partial<RatingProps>) {
  return <Rating label="Score" {...glyphs} {...(props as object)} />;
}

const item = (name: string) => screen.getByRole('radio', { name }).closest('.kit-rating__item')!;

describe('Rating', () => {
  it('is a labelled horizontal radio group of max items named by their value text', () => {
    const { container } = render(<Stars className="extra" />);
    const group = screen.getByRole('radiogroup', { name: 'Score' });
    expect(group).toHaveAttribute('aria-orientation', 'horizontal');
    expect(container.firstElementChild).toHaveClass('kit-rating', 'extra');
    expect(screen.getAllByRole('radio').map((radio) => radio.getAttribute('value'))).toEqual(['1', '2', '3', '4', '5']);
    expect(screen.getByRole('radio', { name: '3 of 5' })).not.toHaveAttribute('aria-label');
  });

  it('takes a translated value text and another max', () => {
    render(<Stars max={3} valueText={(n, max) => `${n}/${max} points`} />);
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByRole('radio', { name: '2/3 points' })).toBeInTheDocument();
  });

  it('can be named with aria-label instead of a visible label', () => {
    render(<Rating aria-label="Quality" {...glyphs} />);
    expect(screen.getByRole('radiogroup', { name: 'Quality' })).toBeInTheDocument();
  });

  it('fills items up to the value with the chosen glyph', () => {
    render(<Stars defaultValue={2} />);
    expect(screen.getAllByTestId('full')).toHaveLength(2);
    expect(screen.getAllByTestId('empty')).toHaveLength(3);
    expect(item('2 of 5')).toHaveAttribute('data-filled', 'true');
    expect(item('2 of 5')).toHaveAttribute('data-selected', 'true');
    expect(item('3 of 5')).not.toHaveAttribute('data-filled');
  });

  it('chooses with a press, arrow keys, Home and End', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Stars onChange={onChange} />);
    await user.click(screen.getByRole('radio', { name: '2 of 5' }));
    expect(onChange).toHaveBeenLastCalledWith(2);
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith(3);
    await user.keyboard('{End}');
    expect(onChange).toHaveBeenLastCalledWith(5);
    expect(screen.getByRole('radio', { name: '5 of 5' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: '5 of 5' })).toBeChecked();
    await user.keyboard('{Home}');
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByRole('radio', { name: '1 of 5' })).toHaveFocus();
  });

  it('follows a controlled value', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<number | null>(null);
      return <Stars value={value} onChange={setValue} showValue />;
    }
    render(<Controlled />);
    await user.click(screen.getByRole('radio', { name: '4 of 5' }));
    expect(screen.getByRole('radio', { name: '4 of 5' })).toBeChecked();
    expect(screen.getAllByTestId('full')).toHaveLength(4);
  });

  it('previews the value up to a hovered item without changing it', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Stars defaultValue={1} onChange={onChange} />);
    await user.hover(item('4 of 5'));
    expect(screen.getAllByTestId('full')).toHaveLength(4);
    expect(item('3 of 5')).toHaveAttribute('data-preview', 'true');
    expect(item('5 of 5')).not.toHaveAttribute('data-preview');
    expect(screen.getByRole('radio', { name: '1 of 5' })).toBeChecked();
    await user.unhover(item('4 of 5'));
    expect(screen.getAllByTestId('full')).toHaveLength(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('read-only shows the value, stays focusable, and neither changes nor previews', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Stars defaultValue={3} isReadOnly onChange={onChange} />);
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-readonly', 'true');
    await user.hover(item('5 of 5'));
    expect(screen.getAllByTestId('full')).toHaveLength(3);
    await user.tab();
    expect(screen.getByRole('radio', { name: '3 of 5' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('radio', { name: '5 of 5' })).toHaveFocus();
    await user.click(screen.getByRole('radio', { name: '1 of 5' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('radio', { name: '3 of 5' })).toBeChecked();
  });

  it('disabled neither changes nor previews', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Stars defaultValue={2} isDisabled onChange={onChange} />);
    for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled();
    await user.hover(item('5 of 5'));
    expect(screen.getAllByTestId('full')).toHaveLength(2);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows the value text beside the row, hidden from assistive technology', () => {
    const { container } = render(<Stars defaultValue={4} showValue />);
    const text = container.querySelector('.kit-rating__value');
    expect(text).toHaveTextContent('4 of 5');
    expect(text).toHaveAttribute('aria-hidden', 'true');
  });

  it('describes the group with its description and error', () => {
    render(<Stars description="Lowest to highest." error="Choose a rating." isRequired />);
    const group = screen.getByRole('radiogroup');
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAttribute('aria-required', 'true');
    expect(group).toHaveAccessibleDescription(expect.stringContaining('Choose a rating.'));
    expect(group).toHaveAccessibleDescription(expect.stringContaining('Lowest to highest.'));
  });
});
