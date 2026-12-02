import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Link } from './Link';

describe('Link', () => {
  it('is a link with the kit and caller classes', () => {
    render(
      <Link href="/terms" className="extra">
        terms
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'terms' });
    expect(link).toHaveAttribute('href', '/terms');
    expect(link).toHaveClass('kit-link', 'extra');
  });

  it('marks the current page', () => {
    render(
      <Link href="/here" aria-current="page">
        here
      </Link>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveAttribute('data-current', 'true');
  });

  it('hides icons from assistive technology', () => {
    render(
      <Link href="/out" iconEnd={<svg data-testid="end" />}>
        out
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'out' })).toBeInTheDocument();
    expect(screen.getByTestId('end').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('opens an external link in a new tab and says so after the visible text', () => {
    render(
      <Link href="https://example.com/doc" isExternal target="_self" rel="next">
        Official source
      </Link>,
    );
    const link = screen.getByRole('link', { name: 'Official source opens in a new tab' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).not.toHaveAttribute('aria-label');
    expect(link.querySelector('.kit-link__icon [data-mark="open-in-new"] svg')).not.toBeNull();
  });

  it('takes a translated new-tab label', () => {
    render(
      <Link href="https://example.com/doc" isExternal newTabLabel="öffnet in neuem Tab">
        Quelle
      </Link>,
    );
    expect(screen.getByRole('link', { name: 'Quelle öffnet in neuem Tab' })).toBeInTheDocument();
  });

  it('lets a caller iconEnd replace the built-in arrow', () => {
    render(
      <Link href="https://example.com/doc" isExternal iconEnd={<svg data-testid="own" />}>
        out
      </Link>,
    );
    expect(screen.getByTestId('own')).toBeInTheDocument();
    expect(screen.getByRole('link').querySelector('[data-mark]')).toBeNull();
  });

  it('adds nothing when not external', () => {
    render(<Link href="/in">in</Link>);
    const link = screen.getByRole('link', { name: 'in' });
    expect(link).not.toHaveAttribute('target');
    expect(link.querySelector('[data-mark]')).toBeNull();
  });
});
