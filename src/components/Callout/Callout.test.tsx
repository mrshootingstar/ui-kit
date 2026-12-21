import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { iconError, iconWarning } from '../../icons';
import { Callout } from './Callout';

describe('Callout', () => {
  it('is static content unless asked to announce', () => {
    const { container } = render(<Callout title="Note" className="extra">Saved on this device.</Callout>);
    const callout = container.firstElementChild!;
    expect(callout).toHaveClass('kit-callout', 'extra');
    expect(callout).not.toHaveAttribute('role');
    expect(callout).toHaveAttribute('data-status', 'neutral');
    expect(screen.getByText('Note')).toHaveClass('kit-callout__title');
  });

  it('announces politely as a status and assertively as an alert', () => {
    render(
      <>
        <Callout announce="polite" status="success">Right answer</Callout>
        <Callout announce="assertive" status="error" action={<button type="button">Retry</button>}>Not saved</Callout>
      </>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Right answer');
    const alert = screen.getByRole('alert');
    expect(alert).toHaveAttribute('data-status', 'error');
    expect(screen.getByRole('button', { name: 'Retry' }).closest('.kit-callout__action')).not.toBeNull();
  });

  it('hides its icon from assistive technology', () => {
    const { container } = render(<Callout icon={<svg />}>Text</Callout>);
    expect(container.querySelector('.kit-callout__icon')).toHaveAttribute('aria-hidden', 'true');
  });

  it('gives a low callout its status glyph unless an icon or null is passed', () => {
    const { container, rerender } = render(<Callout status="warning" emphasis="low">Text</Callout>);
    const icon = () => container.querySelector('.kit-callout__icon');
    expect(icon()).toHaveAttribute('aria-hidden', 'true');
    expect(icon()?.querySelector('path')).toHaveAttribute('d', iconWarning);
    rerender(<Callout status="error" emphasis="low">Text</Callout>);
    expect(icon()?.querySelector('path')).toHaveAttribute('d', iconError);
    rerender(<Callout status="neutral" emphasis="low" icon={<svg data-own="" />}>Text</Callout>);
    expect(icon()?.querySelector('[data-own]')).not.toBeNull();
    rerender(<Callout status="error" emphasis="low" icon={null}>Text</Callout>);
    expect(icon()).toBeNull();
    rerender(<Callout status="error">Text</Callout>);
    expect(icon()).toBeNull();
  });
});
