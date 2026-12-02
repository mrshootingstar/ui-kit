import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Divider } from './Divider';

describe('Divider', () => {
  it('is a horizontal rule by default', () => {
    render(<Divider className="extra" />);
    const rule = screen.getByRole('separator');
    expect(rule.tagName).toBe('HR');
    expect(rule).toHaveClass('kit-divider', 'extra');
    expect(rule).toHaveAttribute('data-orientation', 'horizontal');
    expect(rule).not.toHaveAttribute('data-inset');
  });

  it('announces a vertical rule and its inset', () => {
    render(<Divider orientation="vertical" inset />);
    const rule = screen.getByRole('separator');
    expect(rule).toHaveAttribute('aria-orientation', 'vertical');
    expect(rule).toHaveAttribute('data-inset', 'true');
  });
});
