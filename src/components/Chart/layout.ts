import { scaleLinear } from 'd3-scale';
import { line } from 'd3-shape';

/**
 * One reading: `x` is a day (a `Date`) or a number, `y` the value, or `null` where it is missing. A missing reading
 * keeps its place on the x axis but draws nothing (a gap in a line, no bar), unlike 0.
 */
export type ChartPoint = { x: Date | number; y: number | null };

/** One named line or set of bars. */
export type ChartSeries = { label: string; points: readonly ChartPoint[] };

export type ChartKind = 'line' | 'bar';

/** A tick: its value, and its place along the axis as a percent from the start (x) or the bottom (y). */
export type Tick<T> = { value: T; at: number };

/** One x value with the reading of each series there (`null` where it is missing), and its column. */
export type Slot = {
  x: Date | number;
  ys: (number | null)[];
  /** Where the slot's x sits, in percent from the start. */
  at: number;
  /** The slot's column, in percent from the start, for hovering and for bars. */
  from: number;
  to: number;
  /** Each series' reading as a percent from the bottom, `null` where it is missing. */
  heights: (number | null)[];
  /** Per series: a reading with no reading beside it, drawn as a lone marker since no line reaches it. */
  alone: boolean[];
};

/**
 * A labelled reading: the highest bar, or a line's last reading. `side` is `below` when a line falls into its last
 * reading, so the label sits away from the line; the value axis then keeps room under that reading for it.
 */
export type Callout = { series: number; slot: number; side?: 'below' };

/**
 * A line's end label: its side, and how far it moves along the value axis, in percent of the plot (up above the
 * reading, down below it), so its words cross no gridline.
 */
export type EndLabel = { side?: 'below'; shift: number };

export type ChartLayout = {
  slots: Slot[];
  xTicks: Tick<Date | number>[];
  yTicks: Tick<number>[];
  /** Each series' path in a 100 × 100 box, y down, broken at missing readings; empty for bars. */
  paths: string[];
  /** The height of zero, in percent from the bottom. */
  zero: number;
  /** For one series: the highest bar, or the line's last reading. */
  callout: Callout | null;
};

export const maxSeries = 3;
const yTickCount = 4;
const xTickCount = 6;
/** The share of the value axis kept clear above the highest reading, for its label. */
const headroom = 0.15;
/** The share of the value axis kept clear under a falling line's last reading, for its label. */
const footroom = 0.2;
/**
 * The share of the value axis added at each end, a step at a time, until a line's end label sits within a label's
 * height of its reading, clear of everything; failing that, the step that moves it least.
 */
const labelRoom = 0.08;

/** Up to six x labels, evenly spread over the readings' own x values, first and last included, so a label is never between two days. */
function pickTicks(slots: readonly Slot[]): Tick<Date | number>[] {
  const count = Math.min(slots.length, xTickCount);
  const picked = count === 1 ? [0] : [...new Set(Array.from({ length: count }, (_, index) => Math.round((index * (slots.length - 1)) / (count - 1))))];
  return picked.map((index) => ({ value: slots[index]!.x, at: slots[index]!.at }));
}

/** The least distance between two neighbouring ticks, in percent of the axis: each label's room. 100 for one tick. */
export const tickRoom = (ticks: readonly Tick<unknown>[]) => Math.min(100, ...ticks.slice(1).map((tick, index) => tick.at - ticks[index]!.at));

const key = (x: Date | number) => (typeof x === 'number' ? x : x.getTime());

/**
 * Lays a chart out in percents, so the markup is complete without measuring and the browser scales it. Bars start
 * at zero on a linear, uncapped axis; a line spans its readings. Both round the value axis to nice ticks and keep
 * room above the highest reading for its label. The x axis spans every x given, missing readings included, so
 * passing a range's x values with `y: null` spans the whole range.
 */
export function layoutChart(kind: ChartKind, series: readonly ChartSeries[]): ChartLayout {
  return layoutChartFor(kind, series);
}

/** A line's end label as a share of the plot, in percent of its width and height; measured once the chart is drawn. */
export type EndLabelBox = { width: number; height: number };

/** The share a line's end label is taken to fill before it is measured: a short figure on a phone at large text. */
const unmeasuredLabel: EndLabelBox = { width: 25, height: 10 };

/**
 * `layoutChart`, with the end label of a single line placed clear of the line under it, its dot and every gridline
 * (`endLabel`), for a label of the given share of the plot; the value axis grows until the label has room.
 */
export function layoutChartFor(kind: ChartKind, series: readonly ChartSeries[], label: EndLabelBox = unmeasuredLabel): ChartLayout & { endLabel: EndLabel | null } {
  if (series.length > maxSeries) throw new Error(`A chart takes 1 to ${maxSeries} series; fold the rest into one, or use more charts.`);
  const byX = new Map<number, { x: Date | number; ys: (number | null)[] }>();
  series.forEach((one, index) => {
    for (const point of one.points) {
      if (!Number.isFinite(key(point.x))) continue;
      const entry = byX.get(key(point.x)) ?? { x: point.x, ys: series.map(() => null) };
      if (point.y !== null && Number.isFinite(point.y)) entry.ys[index] = point.y;
      byX.set(key(point.x), entry);
    }
  });
  const columns = [...byX.entries()].sort(([a], [b]) => a - b).map(([, entry]) => entry);
  const values = columns.flatMap((column) => column.ys.filter((y): y is number => y !== null));
  if (values.length === 0) return { slots: [], xTicks: [], yTicks: [], paths: series.map(() => ''), zero: 0, callout: null, endLabel: null };

  const low = Math.min(...values);
  const high = Math.max(...values);
  const flat = low === high;
  const whole = values.every(Number.isInteger);
  const domain = kind === 'bar' || flat ? [Math.min(0, low), Math.max(0, high)] : [low, high];
  if (domain[0] === domain[1]) domain[1] = domain[0]! + 1;
  const y = scaleLinear().domain(domain).nice(yTickCount);
  const [bottom, top] = y.domain() as [number, number];
  if (top - Math.max(...domain) < headroom * (top - bottom)) {
    const step = Math.max(y.ticks(yTickCount)[1]! - y.ticks(yTickCount)[0]!, whole ? 1 : 0);
    y.domain([bottom, top + step]);
  }
  const tickValues = y.ticks(yTickCount).filter((value) => !whole || Number.isInteger(value));
  const readings = columns.map((column) => column.ys[0]).filter((value): value is number => value !== null && value !== undefined);
  const falls = kind === 'line' && series.length === 1 && readings.length > 1 && readings.at(-2)! > readings.at(-1)!;
  if (falls) {
    const [floor, ceiling] = y.domain() as [number, number];
    const last = readings.at(-1)!;
    if (last - floor < footroom * (ceiling - floor)) y.domain([(last - footroom * ceiling) / (1 - footroom), ceiling]);
  }
  y.range([0, 100]);
  const firstKey = key(columns[0]!.x);
  const lastKey = key(columns.at(-1)!.x);
  const span: [number, number] = firstKey === lastKey ? [firstKey - 1, lastKey + 1] : [firstKey, lastKey];
  const place = scaleLinear().domain(span).range([0, 100]);
  const position = (value: Date | number) => place(key(value));
  const lineEnd = kind === 'line' && series.length === 1 ? columns.findLastIndex((column) => column.ys[0] !== null) : -1;
  let endLabel: EndLabel | null = null;
  if (lineEnd >= 0) {
    const points = columns.map((column) => ({ at: position(column.x), value: column.ys[0] ?? null }));
    let best: { placed: EndLabel; domain: [number, number] } | null = null;
    for (let step = 0; step <= 6; step += 1) {
      const scaled = points.map((point) => ({ at: point.at, height: point.value === null ? null : y(point.value) }));
      const placed = clearEndLabel(scaled, lineEnd, tickValues.map((value) => y(value)), label, falls);
      const domain = y.domain() as [number, number];
      if (placed && (!best || placed.shift < best.placed.shift)) best = { placed, domain };
      if (placed && placed.shift <= label.height) break;
      const [floor, ceiling] = domain;
      const grow = labelRoom * (ceiling - floor);
      y.domain([floor - grow, ceiling + grow]);
    }
    if (best) y.domain(best.domain);
    endLabel = best?.placed ?? null;
  }
  const height = (value: number) => y(value);
  const yTicks = tickValues.map((value) => ({ value, at: height(value) }));
  const zero = Math.max(0, Math.min(100, height(0)));
  const heightsOf = (ys: (number | null)[]) => ys.map((value) => (value === null ? null : height(value)));

  const columnsAt = (ats: number[], width?: number) =>
    columns.map((column, index) => ({
      ...column,
      at: ats[index]!,
      from: width === undefined ? (index === 0 ? 0 : (ats[index - 1]! + ats[index]!) / 2) : index * width,
      to: width === undefined ? (index === columns.length - 1 ? 100 : (ats[index]! + ats[index + 1]!) / 2) : (index + 1) * width,
      heights: heightsOf(column.ys),
      alone: column.ys.map((value, series) => value !== null && columns[index - 1]?.ys[series] == null && columns[index + 1]?.ys[series] == null),
    }));

  const single = series.length === 1;
  if (kind === 'bar') {
    const width = 100 / columns.length;
    const slots = columnsAt(columns.map((_, index) => (index + 0.5) * width), width);
    const xTicks = pickTicks(slots);
    const peak = high > 0 ? slots.findIndex((slot) => slot.ys[0] === high) : -1;
    return { slots, xTicks, yTicks, paths: series.map(() => ''), zero, callout: single && peak >= 0 ? { series: 0, slot: peak } : null, endLabel: null };
  }

  const slots = columnsAt(columns.map((column) => position(column.x)));
  const xTicks = pickTicks(slots);
  const paths = series.map((_, index) =>
    line<Slot>()
      .defined((slot) => slot.heights[index] !== null)
      .x((slot) => slot.at)
      .y((slot) => 100 - slot.heights[index]!)(slots) ?? '',
  );
  const lastReading = slots.findLastIndex((slot) => slot.ys[0] !== null);
  const placed = endLabel ?? { ...(falls ? { side: 'below' as const } : {}), shift: 0 };
  return {
    slots,
    xTicks,
    yTicks,
    paths,
    zero,
    callout: single && lastReading >= 0 ? { series: 0, slot: lastReading, ...(placed.side ? { side: placed.side } : {}) } : null,
    endLabel: single && lastReading >= 0 ? placed : null,
  };
}

/**
 * The band an end label may take beside its reading, in percent of the plot: from `near` to `far` from the reading,
 * the gap and half the dot first, then a line of words. The plot and the words both scale with the text size, so a
 * share of the plot holds at every size; the band is generous, so a theme's line height has room.
 */
const labelNear = 2.5;
const labelFar = 15.5;
/** The room kept between the label's band and a gridline, in percent of the plot. */
const gridClear = 1;

/**
 * Where a line's end label goes so its words cross no gridline: on its preferred side (`below` for a line falling
 * into its last reading, else above), moved away from the reading past any gridline in the way, or on the other side
 * when the plot has no room left on the preferred one.
 */
export function placeEndLabel(height: number, gridlines: readonly number[], side?: 'below'): EndLabel {
  const preferBelow = side === 'below';
  return endLabelOn(height, gridlines, preferBelow) ?? endLabelOn(height, gridlines, !preferBelow) ?? { ...(side ? { side } : {}), shift: 0 };
}

/** An end label on one side, clear of every gridline, or `null` when the plot has no room for it there. */
function endLabelOn(height: number, gridlines: readonly number[], below: boolean): EndLabel | null {
  let shift = 0;
  for (let step = 0; step <= gridlines.length; step += 1) {
    const low = below ? height - shift - labelFar : height + shift + labelNear;
    const high = below ? height - shift - labelNear : height + shift + labelFar;
    if (low < 0 || high > 100) return null;
    const crossed = gridlines.filter((at) => at > low - gridClear && at < high + gridClear);
    if (crossed.length === 0) return { ...(below ? { side: 'below' as const } : {}), shift };
    shift = below ? height - labelNear - (Math.min(...crossed) - gridClear) : Math.max(...crossed) + gridClear - (height + labelNear);
  }
  return null;
}

/** The room kept between an end label and the line's painted stroke, in percent of the plot's height. */
const strokeClear = 1.5;

/** The lowest and highest height of a line, broken at missing readings, between two places along the x axis. */
function lineRange(points: readonly { at: number; height: number | null }[], from: number, to: number): [number, number] | null {
  const heights: number[] = [];
  points.forEach((point, index) => {
    if (point.height !== null && point.at >= from && point.at <= to) heights.push(point.height);
    const next = points[index + 1];
    if (point.height === null || !next || next.height === null || next.at === point.at) return;
    for (const edge of [from, to]) {
      if (edge > point.at && edge < next.at) heights.push(point.height + ((next.height - point.height) * (edge - point.at)) / (next.at - point.at));
    }
  });
  return heights.length > 0 ? [Math.min(...heights), Math.max(...heights)] : null;
}

/**
 * A single line's end label, placed clear of the line under it (over the label's whole width), its dot and every
 * gridline: on whichever side needs it moved least from the reading, the preferred side on a tie, or `null` when the
 * plot has no room on either side. The label reads away from the nearer edge, as the chart draws it.
 */
function clearEndLabel(points: readonly { at: number; height: number | null }[], end: number, gridlines: readonly number[], label: EndLabelBox, preferBelow: boolean): EndLabel | null {
  const reading = points[end]!;
  const height = reading.height!;
  const reach = label.width + 1;
  const [from, to] = reading.at < 50 ? [reading.at, reading.at + reach] : [reading.at - reach, reading.at];
  const [lowest, highest] = lineRange(points, from, to) ?? [height, height];
  const near = labelNear;
  const far = labelNear + 2 + label.height;
  const onSide = (below: boolean): EndLabel | null => {
    let shift = Math.max(0, below ? height - near - (lowest - strokeClear) : highest + strokeClear - (height + near));
    for (let step = 0; step <= gridlines.length; step += 1) {
      const low = below ? height - shift - far : height + shift + near;
      const high = below ? height - shift - near : height + shift + far;
      if (low < 0 || high > 100) return null;
      const crossed = gridlines.filter((at) => at > low - gridClear && at < high + gridClear);
      if (crossed.length === 0) return { ...(below ? { side: 'below' as const } : {}), shift };
      shift = below ? height - near - (Math.min(...crossed) - gridClear) : Math.max(...crossed) + gridClear - (height + near);
    }
    return null;
  };
  const sides = [onSide(preferBelow), onSide(!preferBelow)].filter((side): side is EndLabel => side !== null);
  return sides.sort((a, b) => a.shift - b.shift)[0] ?? null;
}

