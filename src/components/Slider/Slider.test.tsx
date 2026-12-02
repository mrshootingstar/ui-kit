import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Slider } from './Slider';

describe('Slider', () => {
  it('is a labelled slider that shows its value', () => {
    const { container } = render(<Slider label="Volume" defaultValue={40} className="extra" />);
    expect(screen.getByRole('slider', { name: 'Volume' })).toHaveValue('40');
    expect(container.querySelector('.kit-slider__output')).toHaveTextContent('40');
    expect(container.firstElementChild).toHaveClass('kit-slider', 'extra');
  });

  it('steps with arrow keys and jumps with Home and End', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Slider label="Volume" defaultValue={40} onChange={onChange} />);
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith(41);
    await user.keyboard('{End}');
    expect(onChange).toHaveBeenLastCalledWith(100);
    await user.keyboard('{Home}');
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it('formats its value', () => {
    const { container } = render(<Slider label="Speed" minValue={0} maxValue={1} step={0.01} defaultValue={0.5} formatOptions={{ style: 'percent' }} />);
    expect(container.querySelector('.kit-slider__output')).toHaveTextContent('50%');
  });

  it('cannot change while disabled', () => {
    const { container } = render(<Slider label="Volume" isDisabled />);
    expect(screen.getByRole('slider')).toBeDisabled();
    expect(container.firstElementChild).toHaveAttribute('data-disabled', 'true');
  });
});
