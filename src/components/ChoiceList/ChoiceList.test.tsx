import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ChoiceList, ChoiceListItem, type ChoiceListProps } from './ChoiceList';

function Choices(props: Partial<ChoiceListProps>) {
  return (
    <ChoiceList label="Answers" {...props}>
      <ChoiceListItem id="a">First</ChoiceListItem>
      <ChoiceListItem id="b" className="extra">
        Second
      </ChoiceListItem>
    </ChoiceList>
  );
}

describe('ChoiceList', () => {
  it('is a named list of unpressed buttons and merges the caller classes', () => {
    render(<Choices className="outer" />);
    const list = screen.getByRole('list', { name: 'Answers' });
    expect(list).toHaveClass('kit-choice-list', 'outer');
    expect(screen.getAllByRole('listitem')[1]).toHaveClass('kit-choice-list-item', 'extra');
    for (const button of screen.getAllByRole('button')) {
      expect(button).toHaveAttribute('aria-pressed', 'false');
      expect(button).not.toHaveAttribute('aria-disabled');
    }
  });

  it('answers on one press and holds the pick as selected when uncontrolled', async () => {
    const onChange = vi.fn();
    render(<Choices onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Second' }));
    expect(onChange).toHaveBeenCalledWith('b');
    const pick = screen.getByRole('button', { name: 'Second, Your answer' });
    expect(pick).toHaveAttribute('aria-pressed', 'true');
    expect(pick.closest('li')).toHaveAttribute('data-mark', 'selected');
    expect(pick.closest('li')).toHaveAttribute('data-selected', 'true');
    await userEvent.click(pick);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('locks every choice while keeping it focusable and names each mark', async () => {
    const onChange = vi.fn();
    render(<Choices value="b" isDisabled marks={{ a: 'right', b: 'wrong' }} onChange={onChange} wrongLabel="Your answer, wrong" />);
    const right = screen.getByRole('button', { name: 'First, Right answer' });
    const wrong = screen.getByRole('button', { name: 'Second, Your answer, wrong' });
    expect(right).toHaveAttribute('aria-disabled', 'true');
    expect(right).not.toBeDisabled();
    expect(right.closest('li')).toHaveAttribute('data-mark', 'right');
    expect(wrong.closest('li')).toHaveAttribute('data-mark', 'wrong');
    expect(screen.getByRole('list')).toHaveAttribute('data-disabled', 'true');
    await userEvent.tab();
    expect(right).toHaveFocus();
    await userEvent.click(right);
    await userEvent.keyboard('{Enter}');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('leaves unmarked choices neutral and follows a controlled value', () => {
    const { rerender } = render(<Choices value={null} />);
    expect(screen.getByRole('button', { name: 'First' }).closest('li')).not.toHaveAttribute('data-mark');
    rerender(<Choices value="a" />);
    expect(screen.getByRole('button', { name: 'First, Your answer' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('reads a marker once, before the label, and keeps an aria-hidden marker silent', () => {
    render(
      <ChoiceList label="Answers" value="a" marks={{ a: 'right' }}>
        <ChoiceListItem id="a" marker="A">
          Stop at the line
        </ChoiceListItem>
        <ChoiceListItem id="b" marker={<span aria-hidden>B</span>}>
          Keep going
        </ChoiceListItem>
      </ChoiceList>,
    );
    const lettered = screen.getByRole('button', { name: 'A, Stop at the line, Right answer' });
    expect(lettered.querySelector('.kit-choice-list-item__content > .kit-choice-list-item__marker')).toHaveTextContent('A,');
    const silent = screen.getByRole('button', { name: 'Keep going' });
    expect(silent.querySelector('.kit-choice-list-item__marker-separator')).toBeNull();
  });

  it('keeps the unmarked row structure without a marker', () => {
    render(<Choices />);
    const button = screen.getByRole('button', { name: 'First' });
    expect(button.querySelector('.kit-choice-list-item__content')).toBeNull();
    expect(button.querySelector(':scope > .kit-choice-list-item__label')).toHaveTextContent('First');
  });

  it('emphasizes a mark only when it turns right after mount, unless opted out', () => {
    const { rerender } = render(<Choices marks={{ b: 'right' }} />);
    const row = (name: RegExp) => screen.getByRole('button', { name }).closest('li');
    expect(row(/^Second/)).not.toHaveAttribute('data-emphasized');
    rerender(<Choices marks={{ a: 'right', b: 'right' }} />);
    expect(row(/^First/)).toHaveAttribute('data-emphasized', 'true');
    expect(row(/^Second/)).not.toHaveAttribute('data-emphasized');
    rerender(<Choices marks={{ a: 'wrong', b: 'right' }} />);
    expect(row(/^First/)).not.toHaveAttribute('data-emphasized');
    rerender(<Choices marks={{ a: 'right', b: 'right' }} emphasizeRight={false} />);
    expect(row(/^First/)).not.toHaveAttribute('data-emphasized');
  });
});
