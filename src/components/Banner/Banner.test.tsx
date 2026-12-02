import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Banner } from './Banner';

describe('Banner', () => {
  it('is a Callout with the banner class and its tone', () => {
    const { container } = render(<Banner status="warning" className="extra">Pending</Banner>);
    expect(container.firstElementChild).toHaveClass('kit-callout', 'kit-banner', 'extra');
    expect(container.firstElementChild).toHaveAttribute('data-status', 'warning');
  });

  it('puts the dismiss control after the action, at the far end', () => {
    render(
      <Banner action={<button type="button">Retry</button>} closeAction={<button type="button">Dismiss</button>}>
        Text
      </Banner>,
    );
    const slot = screen.getByRole('button', { name: 'Retry' }).parentElement!;
    expect(slot).toHaveClass('kit-callout__action');
    expect(slot.lastElementChild).toHaveClass('kit-banner__close');
    expect(slot.lastElementChild).toContainElement(screen.getByRole('button', { name: 'Dismiss' }));
  });

  it('draws no action slot without an action or a dismiss control', () => {
    const { container } = render(<Banner>Text</Banner>);
    expect(container.querySelector('.kit-callout__action')).toBeNull();
  });
});
