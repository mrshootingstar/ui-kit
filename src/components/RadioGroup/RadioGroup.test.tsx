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
});
