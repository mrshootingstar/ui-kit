import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CircularProgress } from './CircularProgress';

describe('CircularProgress', () => {
  it('is a named progress bar whose arc follows the value', () => {
    render(<CircularProgress label="Upload" value={3} maxValue={8} valueText="3 of 8 files" className="extra" />);
    const bar = screen.getByRole('progressbar', { name: 'Upload' });
    expect(bar).toHaveClass('kit-circular-progress', 'extra');
    expect(bar).toHaveAttribute('aria-valuenow', '3');
    expect(bar).toHaveAttribute('aria-valuetext', '3 of 8 files');
    expect(bar.querySelector('.kit-circular-progress__indicator')).toHaveAttribute('stroke-dasharray', '37.5 62.5');
  });

  it('never announces an unknown amount as zero', () => {
    render(<CircularProgress label="Loading" isIndeterminate />);
    const bar = screen.getByRole('progressbar', { name: 'Loading' });
    expect(bar).not.toHaveAttribute('aria-valuenow');
    expect(bar).toHaveAttribute('data-indeterminate', 'true');
  });
});
