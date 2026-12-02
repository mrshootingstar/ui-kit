import { render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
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
    expect(screen.getByText('Second')).toBeInTheDocument();
  });

  it('uses 12 columns only from 760px of container width and never under comfort', () => {
    const css = readFileSync(join(import.meta.dirname, 'Grid.css'), 'utf8');
    expect(css).toMatch(/@container kit-grid \(width >= 760px\)/);
    expect(css).toMatch(/\.kit-grid__track:not\(\[data-comfort\] \*\) \{\s*grid-template-columns: repeat\(12/);
    expect(css).toMatch(/\.kit-grid__track \{[^}]*grid-template-columns: minmax\(0, 1fr\)/);
  });
});
