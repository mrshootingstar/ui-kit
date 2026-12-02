import { render, screen } from '@testing-library/react';
import { I18nProvider } from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import { stackedMeterPercents } from './percents';
import { StackedMeter, type StackedMeterSegment } from './StackedMeter';

const segments: StackedMeterSegment[] = [
  { id: 'done', label: 'done', value: 31, tone: 'success', pattern: 'solid' },
  { id: 'pending', label: 'pending', value: 12, tone: 'warning', pattern: 'hatch' },
  { id: 'excluded', label: 'excluded', value: 4, tone: 'neutral', pattern: 'dots' },
  { id: 'missing', label: 'missing', value: 3, tone: 'error', pattern: 'outline' },
];

describe('stackedMeterPercents', () => {
  it('gives whole percents of the total', () => {
    expect(stackedMeterPercents([31, 12, 4, 3])).toEqual([62, 24, 8, 6]);
  });

  it('always sums to 100, giving the leftover points to the largest remainders', () => {
    expect(stackedMeterPercents([1, 1, 1])).toEqual([34, 33, 33]);
    expect(stackedMeterPercents([2, 2, 1, 1, 1])).toEqual([29, 29, 14, 14, 14]);
    expect(stackedMeterPercents([995, 3, 2])).toEqual([100, 0, 0]);
    expect(stackedMeterPercents([990, 6, 4])).toEqual([99, 1, 0]);
    for (const values of [[1, 2, 3], [7, 7, 7, 7, 7, 7], [1, 1000], [0.1, 0.2, 0.3]]) {
      expect(stackedMeterPercents(values).reduce((sum, value) => sum + value, 0)).toBe(100);
    }
  });

  it('gives all zeros for a zero total, without dividing by zero', () => {
    expect(stackedMeterPercents([0, 0, 0])).toEqual([0, 0, 0]);
    expect(stackedMeterPercents([])).toEqual([]);
  });

  it('clamps negative, NaN and infinite values to 0', () => {
    expect(stackedMeterPercents([-5, 1, 1])).toEqual([0, 50, 50]);
    expect(stackedMeterPercents([Number.NaN, Number.POSITIVE_INFINITY, 2])).toEqual([0, 0, 100]);
    expect(stackedMeterPercents([-1, -2])).toEqual([0, 0]);
  });
});

describe('StackedMeter', () => {
  it('is one named image described by its line, and merges the caller class', () => {
    const { container } = render(<StackedMeter label="Coverage" segments={segments} showLine className="extra" />);
    const bar = screen.getByRole('img', { name: 'Coverage' });
    expect(container.firstElementChild).toHaveClass('kit-stacked-meter', 'extra');
    expect(bar).toHaveAccessibleDescription('62% done 31 · 24% pending 12 · 8% excluded 4 · 6% missing 3');
    const line = container.querySelector('.kit-stacked-meter__line')!;
    expect(line.id).toBe(bar.getAttribute('aria-describedby'));
    expect(line.querySelectorAll('.kit-stacked-meter__key')).toHaveLength(4);
  });

  it('draws each segment with its tone, pattern and percent', () => {
    const { container } = render(<StackedMeter label="Coverage" segments={segments} />);
    const parts = [...container.querySelectorAll<HTMLElement>('.kit-stacked-meter__segment')];
    expect(parts.map((part) => [part.dataset.tone, part.dataset.pattern, part.style.flexGrow])).toEqual([
      ['success', 'solid', '62'],
      ['warning', 'hatch', '24'],
      ['neutral', 'dots', '8'],
      ['error', 'outline', '6'],
    ]);
  });

  it('keeps the description in a hidden copy when the line is not shown', () => {
    const { container } = render(<StackedMeter label="Coverage" segments={segments} />);
    expect(container.querySelector('.kit-stacked-meter__line')).toBeNull();
    expect(screen.getByRole('img', { name: 'Coverage' })).toHaveAccessibleDescription(
      '62% done 31 · 24% pending 12 · 8% excluded 4 · 6% missing 3',
    );
    expect(container.querySelector('.kit-stacked-meter__description')).toHaveTextContent('62% done 31');
  });

  it('formats each segment with formatLine and the locale', () => {
    render(
      <I18nProvider locale="de-DE">
        <StackedMeter
          label="Abdeckung"
          segments={[
            { id: 'a', label: 'fertig', value: 1500, tone: 'primary', pattern: 'solid' },
            { id: 'b', label: 'offen', value: 500, tone: 'tertiary', pattern: 'hatch' },
          ]}
          formatLine={(share) => `${share.label}: ${share.valueText} (${share.percentText})`}
          showLine
        />
      </I18nProvider>,
    );
    expect(screen.getByRole('img', { name: 'Abdeckung' })).toHaveAccessibleDescription(/^fertig: 1\.500 \(75\s%\) · offen: 500 \(25\s%\)$/);
  });

  it('leaves zero parts out of the bar but names them in the line, and shows an empty track for a zero total', () => {
    const { container } = render(
      <StackedMeter
        label="Empty"
        segments={[
          { id: 'a', label: 'done', value: 0, tone: 'success', pattern: 'solid' },
          { id: 'b', label: 'left', value: -2, tone: 'neutral', pattern: 'outline' },
        ]}
        showLine
      />,
    );
    expect(container.querySelectorAll('.kit-stacked-meter__segment')).toHaveLength(0);
    expect(screen.getByRole('img', { name: 'Empty' })).toHaveAccessibleDescription('0% done 0 · 0% left 0');
  });
});
