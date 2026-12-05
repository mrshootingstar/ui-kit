import { render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DayMarks } from './DayMarks';

const items = [
  { text: '9:00', status: 'warning' as const, icon: <svg data-testid="icon" /> },
  { text: '12:30', status: 'success' as const },
  { text: '15:00' },
  { text: '18:00', status: 'error' as const },
  { text: '20:00' },
];

describe('DayMarks', () => {
  it('draws up to max marks with their status and counts the rest', () => {
    const { container } = render(<DayMarks items={items} className="extra" />);
    const marks = container.querySelectorAll('.kit-day-marks__item');
    expect(container.firstElementChild).toHaveClass('kit-day-marks', 'extra');
    expect(Array.from(marks, (mark) => mark.getAttribute('data-status'))).toEqual(['warning', 'success', 'neutral']);
    expect(Array.from(marks, (mark) => mark.querySelector('.kit-day-marks__text')!.getAttribute('data-text'))).toEqual(['9:00', '12:30', '15:00']);
    // Drawn as generated content, so no text node competes with the day button's name.
    expect(container.textContent).toBe('');
    expect(container.querySelector('.kit-day-marks__icon [data-testid="icon"]')).not.toBeNull();
    expect(container.querySelector('.kit-day-marks__more')).toHaveAttribute('data-text', '+2');
  });

  it('takes max and a translated count', () => {
    const { container } = render(<DayMarks items={items} max={1} more={(hidden) => `${hidden} weitere`} />);
    expect(container.querySelectorAll('.kit-day-marks__item')).toHaveLength(1);
    expect(container.querySelector('.kit-day-marks__more')).toHaveAttribute('data-text', '4 weitere');
  });

  it('draws no count when every mark fits', () => {
    const { container } = render(<DayMarks items={items.slice(0, 2)} />);
    expect(container.querySelector('.kit-day-marks__more')).toBeNull();
  });

  it('gives each status its own glyph shape, not colour alone', () => {
    const css = readFileSync(join(import.meta.dirname, 'Calendar.css'), 'utf8');
    expect(css).toMatch(/\[data-status="warning"\] \.kit-day-marks__glyph \{[^}]*clip-path: polygon/);
    expect(css).toMatch(/\[data-status="error"\] \.kit-day-marks__glyph \{[^}]*clip-path: none/);
    expect(css).toMatch(/\[data-status="success"\] \.kit-day-marks__glyph \{[^}]*background-color/);
    expect(css).toMatch(/\[data-status="draft"\] \.kit-day-marks__glyph \{[^}]*background-image: linear-gradient/);
  });

  it('draws a repeat glyph after the text and marks planned occurrences', () => {
    const { container } = render(<DayMarks items={[{ text: '9:00', repeats: true }, { text: '10:00', projected: true }]} />);
    const [first, second] = container.querySelectorAll('.kit-day-marks__item');
    expect(first!.lastElementChild).toHaveClass('kit-day-marks__repeat');
    expect(first).not.toHaveAttribute('data-projected');
    expect(second).toHaveAttribute('data-projected', 'true');
    expect(second!.querySelector('.kit-day-marks__repeat')).toBeNull();
    expect(container.textContent).toBe('');
  });
});
