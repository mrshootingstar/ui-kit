import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

describe('Badge', () => {
  it('shows its words with a neutral status by default', () => {
    const { container } = render(<Badge label="12 new" className="extra" />);
    expect(screen.getByText('12 new')).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass('kit-badge', 'extra');
    expect(container.firstElementChild).toHaveAttribute('data-status', 'neutral');
  });

  it.each(['success', 'warning', 'error', 'tertiary'] as const)('exposes the %s status as a data hook', (status) => {
    const { container } = render(<Badge label="State" status={status} />);
    expect(container.firstElementChild).toHaveAttribute('data-status', status);
  });

  it('is not interactive and hides its icon', () => {
    const { container } = render(<Badge label="Done" icon={<svg data-testid="icon" />} />);
    expect(container.querySelector('button, a, [tabindex]')).toBeNull();
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });
});
