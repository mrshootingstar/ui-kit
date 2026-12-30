import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LinearProgress } from './LinearProgress';

describe('LinearProgress', () => {
  it('is a named progress bar with its value and words', () => {
    render(<LinearProgress label="Course" value={12} maxValue={30} valueText="12 of 30" className="extra" />);
    const bar = screen.getByRole('progressbar', { name: 'Course' });
    expect(bar).toHaveClass('kit-linear-progress', 'extra');
    expect(bar).toHaveAttribute('aria-valuenow', '12');
    expect(bar).toHaveAttribute('aria-valuetext', '12 of 30');
    expect(bar.querySelector<HTMLElement>('.kit-linear-progress__indicator')!.style.inlineSize).toBe('40%');
    expect(bar.querySelector('.kit-linear-progress__stop')).not.toBeNull();
  });

  it('never announces an unknown amount as zero', () => {
    render(<LinearProgress label="Saving" isIndeterminate />);
    const bar = screen.getByRole('progressbar', { name: 'Saving' });
    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).toHaveAttribute('data-indeterminate', 'true');
    expect(bar.querySelector('.kit-linear-progress__stop')).toBeNull();
  });

  it('names its indeterminate style only while the amount is unknown', () => {
    const { rerender } = render(<LinearProgress label="Answer" isIndeterminate />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('data-indeterminate-style', 'sweep');
    rerender(<LinearProgress label="Answer" isIndeterminate indeterminateStyle="flow" />);
    expect(bar).toHaveAttribute('data-indeterminate-style', 'flow');
    rerender(<LinearProgress label="Answer" value={40} indeterminateStyle="flow" />);
    expect(bar).not.toHaveAttribute('data-indeterminate-style');
  });
});
