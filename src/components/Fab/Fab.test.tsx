import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Fab } from './Fab';

describe('Fab', () => {
  it('is a button named by its label, with a decorative icon', () => {
    render(
      <Fab icon={<svg data-testid="glyph" />} className="extra">
        New item
      </Fab>,
    );
    const fab = screen.getByRole('button', { name: 'New item' });
    expect(fab).toHaveClass('kit-fab', 'extra');
    expect(screen.getByTestId('glyph').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('runs onPress from a click and from the keyboard', async () => {
    const onPress = vi.fn();
    const user = userEvent.setup();
    render(
      <Fab icon={<span />} onPress={onPress}>
        New item
      </Fab>,
    );
    await user.click(screen.getByRole('button'));
    await user.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it('does not run when disabled and exposes the disabled hook', async () => {
    const onPress = vi.fn();
    render(
      <Fab icon={<span />} onPress={onPress} isDisabled>
        New item
      </Fab>,
    );
    const fab = screen.getByRole('button');
    await userEvent.click(fab);
    expect(onPress).not.toHaveBeenCalled();
    expect(fab).toHaveAttribute('data-disabled');
  });

  it('forwards its ref to the button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Fab icon={<span />} ref={ref}>
        New item
      </Fab>,
    );
    expect(ref.current).toBe(screen.getByRole('button'));
  });
});
