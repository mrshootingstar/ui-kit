import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PressTarget } from './PressTarget';

describe('PressTarget', () => {
  it('is a button named by its content, with the caller class, style and ref', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <PressTarget ref={ref} className="tag" style={{ left: '10%' }}>
        North tower
      </PressTarget>,
    );
    const button = screen.getByRole('button', { name: 'North tower' });
    expect(button).toHaveClass('kit-press-target', 'tag');
    expect(button.style.left).toBe('10%');
    expect(ref.current).toBe(button);
  });

  it('takes an aria-label when the content is not text', () => {
    render(<PressTarget aria-label="Jump to 1:20" />);
    expect(screen.getByRole('button', { name: 'Jump to 1:20' })).toBeInTheDocument();
  });

  it('reports press, hover and focus, with the data hooks', async () => {
    const onPress = vi.fn();
    const onHoverChange = vi.fn();
    const onFocusChange = vi.fn();
    render(
      <PressTarget onPress={onPress} onHoverChange={onHoverChange} onFocusChange={onFocusChange}>
        Marker
      </PressTarget>,
    );
    const button = screen.getByRole('button');
    await userEvent.hover(button);
    expect(onHoverChange).toHaveBeenLastCalledWith(true);
    expect(button).toHaveAttribute('data-hovered', 'true');
    await userEvent.unhover(button);
    expect(onHoverChange).toHaveBeenLastCalledWith(false);
    await userEvent.tab();
    expect(onFocusChange).toHaveBeenLastCalledWith(true);
    expect(button).toHaveAttribute('data-focus-visible', 'true');
    await userEvent.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('passes aria-current to the button, and writes none when left out', () => {
    render(
      <>
        <PressTarget aria-current>Shown</PressTarget>
        <PressTarget aria-current="page">Page</PressTarget>
        <PressTarget>Other</PressTarget>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Shown' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('button', { name: 'Page' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Other' })).not.toHaveAttribute('aria-current');
  });

  it('does nothing while disabled', async () => {
    const onPress = vi.fn();
    render(
      <PressTarget isDisabled onPress={onPress}>
        Marker
      </PressTarget>,
    );
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-disabled', 'true');
    await userEvent.click(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});
