import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Switch } from './Switch';

describe('Switch', () => {
  it('is a labelled switch with the kit and caller classes', () => {
    const { container } = render(<Switch className="extra">Bigger text</Switch>);
    expect(screen.getByRole('switch', { name: 'Bigger text' })).not.toBeChecked();
    expect(container.firstElementChild).toHaveClass('kit-switch', 'extra');
  });

  it('toggles from a press on the row and from the Space key', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Switch onChange={onChange}>Bigger text</Switch>);
    await user.click(screen.getByText('Bigger text'));
    expect(onChange).toHaveBeenLastCalledWith(true);
    await user.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it('shows a check mark in the handle while on', () => {
    const { container } = render(<Switch defaultSelected>Bigger text</Switch>);
    expect(container.firstElementChild).toHaveAttribute('data-selected', 'true');
    expect(container.querySelector('.kit-switch__icon')).not.toBeNull();
  });

  it('does not toggle while disabled', async () => {
    const onChange = vi.fn();
    render(
      <Switch isDisabled onChange={onChange}>
        Bigger text
      </Switch>,
    );
    await userEvent.click(screen.getByText('Bigger text'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
