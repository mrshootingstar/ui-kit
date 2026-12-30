import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PhoneFrame } from './PhoneFrame';

describe('PhoneFrame', () => {
  it('holds the screen in an iPhone frame by default, with the caller class and ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <PhoneFrame ref={ref} className="extra">
        <p>Today</p>
      </PhoneFrame>,
    );
    expect(ref.current).toHaveClass('kit-phone-frame', 'extra');
    expect(ref.current).toHaveAttribute('data-device', 'iphone');
    expect(screen.getByText('Today').closest('.kit-phone-frame__screen')).not.toBeNull();
  });

  it.each([
    ['iphone', '62px', '34px'],
    ['android', '54px', '24px'],
  ] as const)('gives the %s safe areas as custom properties', (device, top, bottom) => {
    const ref = createRef<HTMLDivElement>();
    render(
      <PhoneFrame ref={ref} device={device}>
        Screen
      </PhoneFrame>,
    );
    expect(ref.current!.style.getPropertyValue('--kit-comp-phone-frame-safe-top')).toBe(top);
    expect(ref.current!.style.getPropertyValue('--kit-comp-phone-frame-safe-bottom')).toBe(bottom);
  });
});
