import { render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HeatGrid, type HeatGridProps } from './HeatGrid';
import { heatStep, heatSteps } from './steps';

const props: HeatGridProps = {
  label: 'Engagement by hour',
  rows: ['Mon', 'Tue'],
  columns: ['09', '10', '11'],
  cells: [
    [{ value: 0, label: '0' }, { value: 10, label: '10' }, { value: 40, label: '40' }],
    [{ value: null, label: '–' }, { value: 21, label: '21' }, { value: 30, label: '30' }],
  ],
  formatValue: (value) => String(Math.round(value)),
  legendLabel: 'Average engagement',
};

describe('heat steps', () => {
  it('splits (0, max] into four equal parts after the step for zero', () => {
    expect(heatSteps(40).map((step) => [step.step, step.from, step.to])).toEqual([['none', 0, 0], ['1', 0, 10], ['2', 10, 20], ['3', 20, 30], ['4', 30, 40]]);
    expect(heatSteps(0)).toEqual([{ step: 'none', from: 0, to: 0 }]);
  });

  it('puts a value in the part whose upper edge it reaches', () => {
    const steps = heatSteps(40);
    expect([null, 0, -3, 0.1, 10, 10.5, 40, 99].map((value) => heatStep(value, steps))).toEqual(['empty', 'none', 'none', '1', '1', '2', '4', '4']);
  });
});

describe('HeatGrid', () => {
  it('is a named table with row and column headers, a visible value in every cell and its step', () => {
    render(<HeatGrid {...props} />);
    const table = screen.getAllByRole('table', { name: 'Engagement by hour' })[0]!;
    expect(within(table).getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['09', '10', '11']);
    expect(within(table).getAllByRole('rowheader').map((cell) => cell.textContent)).toEqual(['Mon', 'Tue']);
    const cells = within(table).getAllByRole('cell').filter((cell) => cell.classList.contains('kit-heat-grid__cell'));
    expect(cells.map((cell) => [cell.textContent, cell.dataset.step])).toEqual([['0', 'none'], ['10', '1'], ['40', '4'], ['–', 'empty'], ['21', '3'], ['30', '3']]);
    expect(table).toHaveAccessibleDescription('Average engagement 0 0–10 10–20 20–30 30–40');
    expect(screen.getByRole('region', { name: 'Engagement by hour' })).toHaveAttribute('tabindex', '0');
  });

  it('renders complete markup without script', () => {
    expect(renderToStaticMarkup(<HeatGrid {...props} />)).toContain('<td class="kit-heat-grid__cell" data-step="4">40</td>');
  });

  it('lists no data in the legend, outlines marked cells, and turns a wide grid for narrow containers', () => {
    const cells = props.cells.map((row, index) => row.map((cell, column) => ({ ...cell, marked: index === 0 && column === 2 })));
    const { container } = render(<HeatGrid {...props} cells={cells} missingLabel="No data" />);
    expect(container.querySelector('.kit-heat-grid__legend')).toHaveTextContent('Average engagementNo data0');
    expect(container.querySelectorAll('[data-marked]')).toHaveLength(2);
    const turned = container.querySelector('[data-form="turned"]')!;
    expect([...turned.querySelectorAll('tbody th')].map((cell) => cell.textContent)).toEqual(['09', '10', '11']);
    expect([...turned.querySelectorAll('thead th')].map((cell) => cell.textContent)).toEqual(['Mon', 'Tue']);
    expect(container.querySelector('.kit-heat-grid')).toHaveAttribute('data-turns');
  });

  it('folds a run of empty rows into one labelled row, but never a single one', () => {
    const empty = { value: null, label: '' };
    const full = { value: 5, label: '5' };
    const { container } = render(
      <HeatGrid {...props} rows={['00', '01', '02', '03', '04']} columns={['Mon']} cells={[[empty], [empty], [full], [empty], [full]]} emptyRunLabel={(from, to) => `${from}–${to}, no data`} />,
    );
    expect([...container.querySelectorAll('[data-form="wide"] tbody th')].map((cell) => cell.textContent)).toEqual(['00–01, no data', '02', '03', '04']);
    expect(container.querySelector('.kit-heat-grid__fold')).toHaveAttribute('colspan', '2');
    expect(container.querySelector('[data-form="turned"]')).toBeNull();
  });

  it('shows short headers while naming them in full, and figures on marked cells only when asked', () => {
    const { container } = render(
      <HeatGrid {...props} rows={['Monday', 'Tue']} shortRows={['Mo', '']} figures="marked" cells={[props.cells[0]!.map((cell, index) => ({ ...cell, marked: index === 2 })), props.cells[1]!]} />,
    );
    const table = container.querySelector('[data-form="wide"]') as HTMLElement;
    expect(within(table).getByRole('rowheader', { name: 'Monday' })).toHaveTextContent('MoMonday');
    expect(within(table).getByRole('rowheader', { name: 'Monday' }).querySelector('[aria-hidden="true"]')).toHaveTextContent('Mo');
    const shown = [...table.querySelectorAll('.kit-heat-grid__cell')].filter((cell) => cell.firstElementChild === null).map((cell) => cell.textContent);
    expect(shown).toEqual(['40']);
    expect(within(table).getByRole('cell', { name: '10' })).toBeInTheDocument();
  });

  it('can show its caption as a heading with a subtitle that describes the figure', () => {
    render(<HeatGrid {...props} headingLevel={3} subtitle="Last 4 weeks" />);
    expect(screen.getByRole('heading', { level: 3, name: 'Engagement by hour' })).toBeInTheDocument();
    expect(screen.getByRole('figure', { name: 'Engagement by hour' })).toHaveAccessibleDescription('Last 4 weeks');
  });

  it('lists the 0 step in the legend only when some cell is 0', () => {
    const cells = props.cells.map((row) => row.map((cell) => (cell.value === 0 ? { value: 5, label: '5' } : cell)));
    const { container } = render(<HeatGrid {...props} cells={cells} />);
    expect(container.querySelector('.kit-heat-grid__key[data-step="none"]')).toBeNull();
    const { container: withZero } = render(<HeatGrid {...props} />);
    expect(withZero.querySelector('.kit-heat-grid__key[data-step="none"]')).not.toBeNull();
  });

  it('shows every nth column header in the wide form, keeping every name for assistive technology', () => {
    const { container } = render(<HeatGrid {...props} columns={['00', '01', '02', '03']} cells={[[0, 1, 2, 3].map((v) => ({ value: v, label: String(v) }))]} rows={['Mon']} columnLabelEvery={2} />);
    const headers = [...container.querySelectorAll('[data-form="wide"] thead th')];
    expect(headers.map((cell) => cell.textContent)).toEqual(['00', '01', '02', '03']);
    expect(headers.map((cell) => cell.firstElementChild === null)).toEqual([true, false, true, false]);
    expect([...container.querySelectorAll('[data-form="turned"] tbody th')].map((cell) => cell.firstElementChild === null)).toEqual([true, true, true, true]);
  });

  it('keeps its headers while loading, busy, with its words a status and no cell values or folds', () => {
    const { container } = render(<HeatGrid {...props} loading="Loading activity" emptyRunLabel={(from, to) => `${from}–${to}`} />);
    expect(screen.getByRole('figure')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Loading activity');
    expect(container.querySelector('[data-fold]')).toBeNull();
    expect([...container.querySelectorAll('[data-form="wide"] .kit-heat-grid__cell')].every((cell) => cell.textContent === '')).toBe(true);
  });
});
