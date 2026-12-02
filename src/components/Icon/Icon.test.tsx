import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon } from './Icon';

describe('Icon', () => {
  it('wraps the glyph and hides it when unlabelled', () => {
    const { container } = render(<Icon glyph={<svg data-testid="glyph" />} className="extra" />);
    const icon = container.firstElementChild!;
    expect(icon).toHaveClass('kit-icon', 'extra');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('glyph').parentElement).toBe(icon);
  });

  it('is a named image when labelled', () => {
    render(<Icon glyph={<svg />} label="Warning" />);
    expect(screen.getByRole('img', { name: 'Warning' })).toBeInTheDocument();
  });
});
