import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('is a named image when labelled', () => {
    render(<Avatar initials="AB" label="Account" className="extra" />);
    const avatar = screen.getByRole('img', { name: 'Account' });
    expect(avatar).toHaveClass('kit-avatar', 'extra');
    expect(avatar).toHaveTextContent('AB');
  });

  it('is hidden when decorative', () => {
    const { container } = render(<Avatar initials="C" />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows the picture instead of the initials', () => {
    const { container } = render(<Avatar src="/picture.png" initials="D" label="Owner" />);
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
    expect(container.querySelector('.kit-avatar__initials')).toBeNull();
  });
});
