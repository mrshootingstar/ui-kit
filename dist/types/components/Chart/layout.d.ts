/**
 * One reading: `x` is a day (a `Date`) or a number, `y` the value, or `null` where it is missing. A missing reading
 * keeps its place on the x axis but draws nothing (a gap in a line, no bar), unlike 0.
 */
export type ChartPoint = {
    x: Date | number;
    y: number | null;
};
/** One named line or set of bars. */
export type ChartSeries = {
    label: string;
    points: readonly ChartPoint[];
};
export type ChartKind = 'line' | 'bar';
/** A tick: its value, and its place along the axis as a percent from the start (x) or the bottom (y). */
export type Tick<T> = {
    value: T;
    at: number;
};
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
export type Callout = {
    series: number;
    slot: number;
    side?: 'below';
};
/**
 * A line's end label: its side, and how far it moves along the value axis, in percent of the plot (up above the
 * reading, down below it), so its words cross no gridline.
 */
export type EndLabel = {
    side?: 'below';
    shift: number;
};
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
export declare const maxSeries = 3;
/** The least distance between two neighbouring ticks, in percent of the axis: each label's room. 100 for one tick. */
export declare const tickRoom: (ticks: readonly Tick<unknown>[]) => number;
/**
 * Lays a chart out in percents, so the markup is complete without measuring and the browser scales it. Bars start
 * at zero on a linear, uncapped axis; a line spans its readings. Both round the value axis to nice ticks and keep
 * room above the highest reading for its label. The x axis spans every x given, missing readings included, so
 * passing a range's x values with `y: null` spans the whole range.
 */
export declare function layoutChart(kind: ChartKind, series: readonly ChartSeries[]): ChartLayout;
/** A line's end label as a share of the plot, in percent of its width and height; measured once the chart is drawn. */
export type EndLabelBox = {
    width: number;
    height: number;
};
/**
 * `layoutChart`, with the end label of a single line placed clear of the line under it, its dot and every gridline
 * (`endLabel`), for a label of the given share of the plot; the value axis grows until the label has room.
 */
export declare function layoutChartFor(kind: ChartKind, series: readonly ChartSeries[], label?: EndLabelBox): ChartLayout & {
    endLabel: EndLabel | null;
};
/**
 * Where a line's end label goes so its words cross no gridline: on its preferred side (`below` for a line falling
 * into its last reading, else above), moved away from the reading past any gridline in the way, or on the other side
 * when the plot has no room left on the preferred one.
 */
export declare function placeEndLabel(height: number, gridlines: readonly number[], side?: 'below'): EndLabel;
