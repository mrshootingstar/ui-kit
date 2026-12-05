import { render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { createRef } from 'react';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Grid } from './Grid';

describe('Grid', () => {
  it('keeps its items in DOM order with their spans as hooks', () => {
    const { container } = render(
      <Grid className="extra">
        <Grid.Item span={8}>First</Grid.Item>
        <Grid.Item>Second</Grid.Item>
      </Grid>,
    );
    expect(container.firstElementChild).toHaveClass('kit-grid', 'extra');
    const [first, second] = Array.from(container.querySelectorAll('.kit-grid__item'));
    expect(first).toHaveTextContent('First');
    expect(first).toHaveAttribute('data-span', '8');
    expect(second).toHaveAttribute('data-span', '12');
    expect(second).toHaveAttribute('data-span-medium', '8');
    expect(second).toHaveAttribute('data-span-compact', '4');
    expect(screen.getByText('Second')).toBeInTheDocument();
  });

  it('renders as a list whose items are list items, the ref on the box inside each', () => {
    const box = createRef<HTMLDivElement>();
    render(
      <Grid as="ol">
        <Grid.Item span={6} spanMedium={4} spanCompact={2} ref={box}>
          Step one
        </Grid.Item>
        <Grid.Item>Step two</Grid.Item>
      </Grid>,
    );
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveClass('kit-grid__item');
    expect(items[0]).toHaveAttribute('data-span-medium', '4');
    expect(items[0]).toHaveAttribute('data-span-compact', '2');
    expect(box.current).toBe(items[0]!.firstElementChild);
    expect(box.current).toHaveClass('kit-grid__content');
  });

  it('spans rows on medium and expanded grids only when asked, and writes no hook for one row', () => {
    const { container } = render(
      <Grid>
        <Grid.Item span={4} rowSpan={2} rowSpanMedium={3}>
          Lead
        </Grid.Item>
        <Grid.Item span={8}>Beside</Grid.Item>
      </Grid>,
    );
    const [lead, beside] = Array.from(container.querySelectorAll<HTMLElement>('.kit-grid__item'));
    expect(lead).toHaveAttribute('data-row-span', '2');
    expect(lead).toHaveAttribute('data-row-span-medium', '3');
    expect(lead!.style.getPropertyValue('--_kit-grid-row-span')).toBe('2');
    expect(beside).not.toHaveAttribute('data-row-span');
    expect(beside).not.toHaveAttribute('data-row-span-medium');
    const css = readFileSync(join(import.meta.dirname, 'Grid.css'), 'utf8');
    expect(css).not.toMatch(/grid-auto-flow/);
    expect(css).not.toMatch(/\.kit-grid__item:not\(\[data-comfort\] \*\) \{\s*grid-column: span var\(--_kit-grid-span-compact, 4\);\s*grid-row/);
  });

  it('uses 4 columns when compact, 8 from 34.5rem and 12 from 47.5rem, and one under comfort', () => {
    const css = readFileSync(join(import.meta.dirname, 'Grid.css'), 'utf8');
    expect(css).toMatch(/\.kit-grid__track:not\(\[data-comfort\] \*\) \{\s*grid-template-columns: repeat\(4/);
    expect(css).toMatch(/@container kit-grid \(width >= 34\.5rem\) \{\s*\.kit-grid__track:not\(\[data-comfort\] \*\) \{\s*grid-template-columns: repeat\(8/);
  });

  it('uses 12 columns only from 47.5rem of container width and never under comfort', () => {
    const css = readFileSync(join(import.meta.dirname, 'Grid.css'), 'utf8');
    expect(css).toMatch(/@container kit-grid \(width >= 47\.5rem\)/);
    expect(css).toMatch(/\.kit-grid__track:not\(\[data-comfort\] \*\) \{\s*grid-template-columns: repeat\(12/);
    expect(css).toMatch(/\.kit-grid__track \{[^}]*grid-template-columns: minmax\(0, 1fr\)/);
  });
});
