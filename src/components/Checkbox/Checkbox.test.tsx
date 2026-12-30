import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('is a labelled checkbox with the kit and caller classes', () => {
    const { container } = render(<Checkbox className="extra">Remind me</Checkbox>);
    expect(screen.getByRole('checkbox', { name: 'Remind me' })).not.toBeChecked();
    expect(container.firstElementChild).toHaveClass('kit-checkbox', 'extra');
  });

  it('toggles from the label, the box and the Space key', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Checkbox onChange={onChange}>Remind me</Checkbox>);
    await user.click(screen.getByText('Remind me'));
    expect(onChange).toHaveBeenLastCalledWith(true);
    await user.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it('shows a check mark when checked and a dash when indeterminate', () => {
    const { container } = render(
      <>
        <Checkbox defaultSelected>A</Checkbox>
        <Checkbox isIndeterminate>B</Checkbox>
        <Checkbox>C</Checkbox>
      </>,
    );
    const [a, b, c] = Array.from(container.children);
    expect(a!.querySelector('[data-mark="check"]')).not.toBeNull();
    expect(b!.querySelector('[data-mark="dash"]')).not.toBeNull();
    expect(b).toHaveAttribute('data-indeterminate', 'true');
    expect(c!.querySelector('.kit-checkbox__mark')).toBeNull();
  });

  it('does not toggle while disabled', async () => {
    const onChange = vi.fn();
    render(
      <Checkbox isDisabled onChange={onChange}>
        Remind me
      </Checkbox>,
    );
    await userEvent.click(screen.getByText('Remind me'));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('checkbox')).toBeDisabled();
  });

  it('exposes invalid as a state hook and to assistive technology', () => {
    const { container } = render(<Checkbox isInvalid>Accept</Checkbox>);
    expect(container.firstElementChild).toHaveAttribute('data-invalid', 'true');
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('ties a description to the checkbox without adding it to the name', () => {
    render(<Checkbox description="Scheduled posts go out at their time.">Post automatically</Checkbox>);
    const box = screen.getByRole('checkbox', { name: 'Post automatically' });
    expect(box).toHaveAccessibleDescription('Scheduled posts go out at their time.');
  });

  it('draws no field column without a description', () => {
    const { container } = render(<Checkbox>Post automatically</Checkbox>);
    expect(container.querySelector('.kit-checkbox-field')).toBeNull();
  });

  it('marks a check mark as drawn only after a person puts it there', async () => {
    const { container } = render(<Checkbox defaultSelected>Remind me</Checkbox>);
    const box = () => container.querySelector('.kit-checkbox__box');
    expect(box()).not.toHaveAttribute('data-drawn');
    await userEvent.click(screen.getByRole('checkbox'));
    await userEvent.click(screen.getByRole('checkbox'));
    expect(box()).toHaveAttribute('data-drawn', 'true');
  });
});
