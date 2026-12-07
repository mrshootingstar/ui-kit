import { fireEvent, render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BarChart, LineChart, type ChartProps } from './Chart';
import { layoutChart, layoutChartFor, placeEndLabel, tickRoom } from './layout';

const day = (n: number) => new Date(Date.UTC(2026, 10, n));
const props: ChartProps = {
  label: 'Followers',
  series: [{ label: 'Followers', points: [1, 2, 3, 4].map((n) => ({ x: day(n), y: n * 10 })) }],
  formatX: (x) => (typeof x === 'number' ? String(x) : `Nov ${x.getUTCDate()}`),
  formatY: (y) => `${y}`,
  xLabel: 'Day',
  emptyLabel: 'No readings',
  tableLabel: 'Show as table',
  chartLabel: 'Show as chart',
};

describe('layoutChart', () => {
  it('starts bars at zero, gives each x an equal column, keeps room above the highest bar and calls it out', () => {
    const layout = layoutChart('bar', [{ label: 'a', points: [{ x: 1, y: 5 }, { x: 2, y: 10 }] }]);
    expect(layout.yTicks.map((tick) => tick.value)).toEqual([0, 2, 4, 6, 8, 10, 12]);
    expect(layout.zero).toBe(0);
    expect(layout.slots.map((slot) => [slot.from, slot.to, slot.at])).toEqual([[0, 50, 25], [50, 100, 75]]);
    expect(layout.slots[1]!.heights[0]).toBeCloseTo((10 / 12) * 100);
    expect(layout.xTicks.map((tick) => tick.value)).toEqual([1, 2]);
    expect(layout.callout).toEqual({ series: 0, slot: 1 });
    expect(layout.paths).toEqual(['']);
  });

  it('keeps the bar axis linear and uncapped, whatever the outlier', () => {
    const layout = layoutChart('bar', [{ label: 'a', points: [{ x: 1, y: 3 }, { x: 2, y: 1000 }] }]);
    const top = layout.yTicks.at(-1)!.value;
    expect(top).toBeGreaterThanOrEqual(1000);
    expect(layout.slots[0]!.heights[0]).toBeCloseTo((3 / top) * 100);
  });

  it('spans a line over its readings, places days by time, labels only real days and calls out the last reading', () => {
    const layout = layoutChart('line', [{ label: 'a', points: [{ x: day(1), y: 20 }, { x: day(2), y: 30 }, { x: day(5), y: 40 }] }]);
    expect(layout.slots.map((slot) => slot.at)).toEqual([0, 25, 100]);
    expect(layout.slots.map((slot) => [slot.from, slot.to])).toEqual([[0, 12.5], [12.5, 62.5], [62.5, 100]]);
    expect(layout.xTicks.map((tick) => tick.value)).toEqual([day(1), day(2), day(5)]);
    expect(layout.paths[0]).toMatch(/^M0,100L25,[\d.]+L100,[\d.]+$/);
    expect(layout.callout).toEqual({ series: 0, slot: 2 });
  });

  it('keeps a missing reading in place: the axis spans it, the line breaks there, a lone reading is a marker', () => {
    const points = [1, 2, 3, 4, 5].map((n) => ({ x: n, y: n === 2 || n === 4 ? null : n }));
    const layout = layoutChart('line', [{ label: 'a', points }]);
    expect(layout.slots.map((slot) => slot.ys[0])).toEqual([1, null, 3, null, 5]);
    expect(layout.slots.map((slot) => slot.alone[0])).toEqual([true, false, true, false, true]);
    expect(layout.paths[0]!.match(/M/g)).toHaveLength(3);
    expect(layout.callout).toEqual({ series: 0, slot: 4 });
  });

  it('spans a range given as missing readings around a single reading', () => {
    const layout = layoutChart('line', [{ label: 'a', points: [1, 2, 3].map((n) => ({ x: day(n), y: n === 3 ? 7 : null })) }]);
    expect(layout.slots.map((slot) => slot.at)).toEqual([0, 50, 100]);
    expect(layout.slots[2]!.alone[0]).toBe(true);
    expect(layout.yTicks[0]!.value).toBe(0);
  });

  it('joins series on x, sorts them, skips bad x values, and calls out nothing for several series', () => {
    const layout = layoutChart('line', [
      { label: 'a', points: [{ x: 3, y: 1 }, { x: 1, y: 2 }] },
      { label: 'b', points: [{ x: 2, y: 3 }, { x: Number.NaN, y: 4 }, { x: 4, y: Number.NaN }] },
    ]);
    expect(layout.slots.map((slot) => [slot.x, ...slot.ys])).toEqual([[1, 2, null], [2, null, 3], [3, 1, null], [4, null, null]]);
    expect(layout.callout).toBeNull();
  });

  it('gives whole-number ticks for whole-number readings and no callout for an all-zero series', () => {
    const zeros = layoutChart('bar', [{ label: 'a', points: [1, 2, 3].map((x) => ({ x, y: 0 })) }]);
    expect(zeros.yTicks.every((tick) => Number.isInteger(tick.value))).toBe(true);
    expect(zeros.callout).toBeNull();
    const small = layoutChart('bar', [{ label: 'a', points: [{ x: 1, y: 1 }, { x: 2, y: 3 }] }]);
    expect(small.yTicks.map((tick) => tick.value)).toEqual([0, 1, 2, 3, 4]);
  });

  it('gives each x label the room to its nearest neighbour', () => {
    const layout = layoutChart('bar', [{ label: 'a', points: Array.from({ length: 11 }, (_, x) => ({ x, y: x })) }]);
    expect(layout.xTicks.map((tick) => tick.value)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(tickRoom(layout.xTicks)).toBeCloseTo(100 * (2 / 11));
  });

  it('gives nothing when there are no readings, and takes at most three series', () => {
    expect(layoutChart('bar', [{ label: 'a', points: [{ x: 1, y: null }] }]).slots).toEqual([]);
    const one = { label: 'a', points: [{ x: 1, y: 1 }] };
    expect(() => layoutChart('line', [one, one, one, one])).toThrow(/1 to 3 series/);
  });
});

describe('LineChart and BarChart', () => {
  it('render complete markup without script: caption, toggle, table, lines, readout and callout', () => {
    const html = renderToStaticMarkup(<LineChart {...props} />);
    expect(html).toContain('<summary class="kit-chart__toggle"><span class="kit-chart__toggle-table">Show as table</span><span class="kit-chart__toggle-chart">Show as chart</span></summary>');
    expect(html).toMatch(/<path class="kit-chart__line" data-series="1" d="M[^"]+"/);
    expect(html).toContain('<th scope="row">Nov 4</th><td>40</td>');
    expect(html).toMatch(/class="kit-chart__callout"[^>]*>40</);
    expect(renderToStaticMarkup(<BarChart {...props} />)).toMatch(/class="kit-chart__callout"[^>]*>40 · Nov 4</);
  });

  it('draws a 0 as a baseline tick and a missing reading as nothing, and words both in the table', () => {
    const series = [{ label: 'Reach', points: [{ x: 1, y: 0 }, { x: 2, y: null }, { x: 3, y: 4 }] }];
    const { container } = render(<BarChart {...props} series={series} missingLabel="No data" />);
    const bars = [...container.querySelectorAll('.kit-chart__slot')].map((slot) => slot.querySelector('.kit-chart__bar')?.hasAttribute('data-zero') ?? 'none');
    expect(bars).toEqual([true, 'none', false]);
    const rows = within(screen.getByRole('table', { hidden: true })).getAllByRole('row', { hidden: true }).map((row) => row.textContent);
    expect(rows).toEqual(['DayReach', '10', '2No data', '34']);
  });

  it('names the figure by its caption, hides the plot, and gives the values as a table with headers', () => {
    render(<BarChart {...props} series={[...props.series, { label: 'Reach', points: [{ x: day(2), y: 7 }] }]} />);
    const figure = screen.getByRole('figure', { name: 'Followers' });
    expect(figure.querySelector('.kit-chart__frame')).toHaveAttribute('aria-hidden', 'true');
    const table = within(figure).getByRole('table', { hidden: true });
    expect(within(table).getAllByRole('columnheader', { hidden: true }).map((cell) => cell.textContent)).toEqual(['Day', 'Followers', 'Reach']);
    expect(within(figure).getByRole('list')).toHaveTextContent('FollowersReach');
    expect(figure.querySelector('.kit-chart__callout')).toBeNull();
  });

  it('marks every series\' last reading as an end dot, keeps the labels shown when narrow two apart, and can head itself', () => {
    const { container } = render(<LineChart {...props} subtitle="Last 4 days" headingLevel={2} />);
    expect([...container.querySelectorAll('.kit-chart__marker[data-end]')].map((marker) => marker.closest('.kit-chart__slot')!.hasAttribute('data-last'))).toEqual([true]);
    for (const count of [2, 3, 4, 5, 6]) {
      const points = Array.from({ length: count }, (_, x) => ({ x, y: x }));
      const { container: chart } = render(<BarChart {...props} series={[{ label: 'a', points }]} />);
      const shown = [...chart.querySelectorAll('.kit-chart__x-axis .kit-chart__tick')].flatMap((tick, index) => (tick.matches('[data-minor], [data-before-end]') ? [] : [index]));
      expect(shown[0]).toBe(0);
      expect(shown.at(-1)).toBe(count - 1);
      if (count > 2) expect(shown.slice(1).every((index, at) => index - shown[at]! >= 2)).toBe(true);
    }
    expect(within(container).getByRole('heading', { level: 2, name: 'Followers' })).toBeInTheDocument();
    expect(within(container).getByRole('figure', { name: 'Followers' })).toHaveAccessibleDescription('Last 4 days');
  });

  it('flips the callout toward the plot and limits it to the room on that side', () => {
    const { container } = render(<BarChart {...props} />);
    const callout = container.querySelector<HTMLElement>('.kit-chart__callout')!;
    expect(callout).toHaveAttribute('data-align', 'end');
    expect(callout.style.maxInlineSize).toBe(callout.style.insetInlineStart);
  });

  it('opens the table with its native toggle', () => {
    const { container } = render(<LineChart {...props} />);
    const details = container.querySelector('details')!;
    fireEvent.click(container.querySelector('summary')!);
    expect(details.open).toBe(true);
  });

  it('shows the empty words in place of the plot and table when there are no readings', () => {
    render(<LineChart {...props} series={[{ label: 'Followers', points: [] }]} />);
    expect(screen.getByText('No readings')).toBeInTheDocument();
    expect(screen.queryByRole('table', { hidden: true })).toBeNull();
  });

  it('puts a line\'s end label below a falling line, with room kept under it, and above a rising one', () => {
    const side = (ys: number[]) => {
      const { container } = render(<LineChart {...props} series={[{ label: 'a', points: ys.map((y, x) => ({ x, y })) }]} />);
      return container.querySelector('.kit-chart__callout')!.getAttribute('data-side');
    };
    expect(side([10, 40, 30])).toBe('below');
    expect(side([10, 20, 30])).toBeNull();
    expect(side([40, 30, 10])).toBe('below');
    const low = layoutChart('line', [{ label: 'a', points: [40, 30, 10].map((y, x) => ({ x, y })) }]);
    expect(low.slots[2]!.heights[0]).toBeGreaterThanOrEqual(19.9);
    expect(low.yTicks[0]!.value).toBeGreaterThanOrEqual(10);
  });

  it('puts the toggle in the caption row when compact, keeping hidden room for its words', () => {
    const { container } = render(<LineChart {...props} compact />);
    const room = container.querySelector('figcaption .kit-chart__toggle-room')!;
    expect(room).toHaveAttribute('aria-hidden', 'true');
    expect(room).toHaveTextContent('Show as tableShow as chart');
    expect(container.querySelector('figure')).toHaveAttribute('data-compact', 'true');
    expect(container.querySelector<HTMLElement>('.kit-chart__frame')!.style.getPropertyValue('--_kit-chart-readout-full')).toBe('2');
    expect(screen.getByRole('figure', { name: 'Followers' })).toBeInTheDocument();
  });

  it('holds the plot\'s place while loading: busy, its words a status, no plot, table or toggle', () => {
    const { container } = render(<LineChart {...props} loading="Loading followers" />);
    expect(screen.getByRole('figure', { name: 'Followers' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Loading followers');
    expect(container.querySelector('.kit-chart__placeholder')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.kit-chart__frame, .kit-chart__table, .kit-chart__toggle')).toBeNull();
  });

  it('moves a line\'s end label past any gridline in its band, away from the reading, and keeps its side', () => {
    expect(placeEndLabel(40, [0, 25, 75, 100])).toEqual({ shift: 0 });
    expect(placeEndLabel(40, [0, 50, 100])).toEqual({ shift: 50 + 1 - (40 + 2.5) });
    expect(placeEndLabel(60, [0, 50, 100], 'below')).toEqual({ side: 'below', shift: 60 - 2.5 - (50 - 1) });
    expect(placeEndLabel(95, [0, 50])).toEqual({ side: 'below', shift: 0 });
  });

  it('grows the value axis until a single line\'s end label has room on its side, clear of gridlines', () => {
    const rising = layoutChartFor('line', [{ label: 'a', points: [200, 400, 800, 1400].map((y, x) => ({ x, y })) }]);
    expect(rising.endLabel!.side).toBeUndefined();
    expect(rising.slots.at(-1)!.heights[0]! + rising.endLabel!.shift + 2.5 + 2 + 10).toBeLessThanOrEqual(100);
  });

  it('places a zig-zag line\'s end label clear of the line over its whole width, not only the last segment', () => {
    const box = { width: 30, height: 10 };
    const clear = (values: number[]) => {
      const layout = layoutChartFor('line', [{ label: 'a', points: values.map((y, x) => ({ x, y })) }], box);
      const end = layout.slots.at(-1)!;
      const label = layout.endLabel!;
      const height = end.heights[0]!;
      const [low, high] = label.side ? [height - label.shift - 2.5 - 2 - box.height, height - label.shift - 2.5] : [height + label.shift + 2.5, height + label.shift + 2.5 + 2 + box.height];
      const under = layout.slots.filter((slot) => slot.at >= end.at - box.width - 1).map((slot) => slot.heights[0]!);
      return under.every((at) => at < low - 1.49 || at > high + 1.49) && low >= 0 && high <= 100;
    };
    expect(clear([2300, 2400, 2250, 2420, 2330, 2280, 2310])).toBe(true);
    expect(clear([2300, 2200, 2350, 2180, 2290, 2340, 2310])).toBe(true);
    expect(clear([10, 90, 10, 90, 10, 90, 50])).toBe(true);
  });
});

