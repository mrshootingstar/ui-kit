import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RadioGroup } from './RadioGroup';

function Reminders(props: Partial<Parameters<typeof RadioGroup>[0]>) {
  return (
    <RadioGroup label="Reminders" {...props}>
      <RadioGroup.Item value="daily">Daily</RadioGroup.Item>
      <RadioGroup.Item value="weekly">Weekly</RadioGroup.Item>
      <RadioGroup.Item value="never" isDisabled>
        Never
      </RadioGroup.Item>
    </RadioGroup>
  );
}

describe('RadioGroup', () => {
  it('is a labelled radio group with the kit and caller classes', () => {
    const { container } = render(<Reminders className="extra" />);
    expect(screen.getByRole('radiogroup', { name: 'Reminders' })).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass('kit-radio-group', 'extra');
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('chooses with a press and moves with arrow keys, skipping disabled options', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Reminders onChange={onChange} />);
    await user.click(screen.getByText('Daily'));
    expect(onChange).toHaveBeenLastCalledWith('daily');
    await user.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith('weekly');
    await user.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith('daily');
  });

  it('marks the chosen item through a state hook', () => {
    render(<Reminders defaultValue="weekly" />);
    expect(screen.getByRole('radio', { name: 'Weekly' })).toBeChecked();
    expect(screen.getByText('Weekly').closest('.kit-radio')).toHaveAttribute('data-selected', 'true');
  });

  it('describes the group with its error', () => {
    render(<Reminders error="Choose one." />);
    const group = screen.getByRole('radiogroup');
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAccessibleDescription('Choose one.');
  });

  it('lays out horizontally on request', () => {
    const { container } = render(<Reminders orientation="horizontal" />);
    expect(container.firstElementChild).toHaveAttribute('data-orientation', 'horizontal');
  });

  it('shows a leading picture after the ring, kept out of the name', () => {
    const { container } = render(
      <RadioGroup label="Card back">
        <RadioGroup.Item value="red" leading={<img src="red.png" alt="" width={24} height={32} />}>
          Red
        </RadioGroup.Item>
        <RadioGroup.Item value="blue">Blue</RadioGroup.Item>
      </RadioGroup>,
    );
    expect(screen.getByRole('radio', { name: 'Red' })).toBeInTheDocument();
    const [first, second] = Array.from(container.querySelectorAll('.kit-radio'));
    const leading = first?.querySelector('.kit-radio__leading');
    expect(leading).toHaveAttribute('aria-hidden', 'true');
    expect(leading?.previousElementSibling).toHaveClass('kit-radio__control');
    expect(leading?.nextElementSibling).toHaveClass('kit-radio__label');
    expect(second?.querySelector('.kit-radio__leading')).toBeNull();
  });
});
