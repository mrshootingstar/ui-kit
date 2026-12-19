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

  it('with columns: marks the grid and its items, sets the counts, and makes a left-out span the full width (#181)', () => {
    const { container } = render(
      <Grid columns={{ medium: 16, expanded: 16 }}>
        <Grid.Item span={4} spanMedium={6} spans={{ compact: 8 }}>
          Label
        </Grid.Item>
        <Grid.Item>Body</Grid.Item>
      </Grid>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute('data-columns', '');
    expect(root.style.getPropertyValue('--_kit-grid-columns-compact')).toBe('12');
    expect(root.style.getPropertyValue('--_kit-grid-columns-medium')).toBe('16');
    expect(root.style.getPropertyValue('--_kit-grid-columns-expanded')).toBe('16');
    const [label, body] = Array.from(container.querySelectorAll<HTMLElement>('.kit-grid__item'));
    expect(label).toHaveAttribute('data-columns', '');
    expect(label!.style.getPropertyValue('--_kit-grid-span')).toBe('4');
    expect(label!.style.getPropertyValue('--_kit-grid-span-medium')).toBe('6');
    expect(label!.style.getPropertyValue('--_kit-grid-span-compact')).toBe('8');
    expect(body!.style.getPropertyValue('--_kit-grid-span')).toBe('16');
    expect(body!.style.getPropertyValue('--_kit-grid-span-medium')).toBe('16');
    expect(body!.style.getPropertyValue('--_kit-grid-span-compact')).toBe('12');
  });

  it('with columns="12": 12 at every class; without columns nothing changes and wide spans clamp to the class', () => {
    const { container } = render(
      <>
        <Grid columns="12">
          <Grid.Item>Twelve</Grid.Item>
        </Grid>
        <Grid>
          <Grid.Item spanMedium={6} spans={{ medium: 10, compact: 6 }}>
            Default
          </Grid.Item>
        </Grid>
      </>,
    );
    const [twelve, plain] = Array.from(container.querySelectorAll<HTMLElement>('.kit-grid'));
    expect(['compact', 'medium', 'expanded'].map((name) => twelve!.style.getPropertyValue(`--_kit-grid-columns-${name}`))).toEqual(['12', '12', '12']);
    expect(plain).not.toHaveAttribute('data-columns');
    expect(plain!.getAttribute('style')).toBeNull();
    const item = plain!.querySelector<HTMLElement>('.kit-grid__item')!;
    expect(item).not.toHaveAttribute('data-columns');
    expect(item).toHaveAttribute('data-span-medium', '6');
    expect(item.style.getPropertyValue('--_kit-grid-span-medium')).toBe('8');
    expect(item.style.getPropertyValue('--_kit-grid-span-compact')).toBe('4');
  });

  it('columns grids use 12 or more columns from 20rem, per-class gutters and margins, and stack below 20rem and under comfort', () => {
    const css = readFileSync(join(import.meta.dirname, 'Grid.css'), 'utf8');
    expect(css).toMatch(/@container kit-grid \(width >= 20rem\) \{\s*\.kit-grid\[data-columns\] > \.kit-grid__track:not\(\[data-comfort\] \*\) \{\s*grid-template-columns: repeat\(var\(--_kit-grid-columns-compact, 12\)/);
    expect(css).toMatch(/@container kit-grid \(width >= 37\.5rem\)[^@]*repeat\(var\(--_kit-grid-columns-medium, 12\)/);
    expect(css).toMatch(/@container kit-grid \(width >= 52\.5rem\)[^@]*repeat\(var\(--_kit-grid-columns-expanded, 12\)/);
    for (const size of ['compact', 'medium', 'expanded']) {
      expect(css).toContain(`column-gap: var(--kit-comp-grid-gutter-${size})`);
      expect(css).toContain(`padding-inline: var(--kit-comp-grid-margin-${size})`);
    }
    expect(css).toMatch(/\.kit-grid__item\[data-columns\] \{\s*grid-column: 1 \/ -1;/);
  });

  it('a subgrid item takes the parent column lines, in a list grid through its content box (#182)', () => {
    const { container } = render(
      <Grid as="ul" columns="12">
        <Grid.Item span={8} subgrid>
          <Grid.Item span={3}>Inner</Grid.Item>
        </Grid.Item>
        <Grid.Item span={4}>Aside</Grid.Item>
      </Grid>,
    );
    const [outer, , aside] = Array.from(container.querySelectorAll('.kit-grid__item'));
    expect(outer).toHaveAttribute('data-subgrid', '');
    expect(aside).not.toHaveAttribute('data-subgrid');
    const css = readFileSync(join(import.meta.dirname, 'Grid.css'), 'utf8');
    expect(css).toMatch(/\.kit-grid__item\[data-subgrid\],\s*\.kit-grid__item\[data-subgrid\] > \.kit-grid__content \{\s*display: grid;\s*grid-template-columns: subgrid;/);
    expect(css).not.toMatch(/\[data-subgrid\][^{]*\{[^}]*column-gap/);
  });
});
