import { type Ref } from 'react';
import { type HeadingLevel } from '../../internal';
import { type ChartPoint, type ChartSeries } from './layout';
export type { ChartPoint, ChartSeries };
export type { HeadingLevel };
export type ChartProps = {
    /** The chart's visible caption and accessible name, such as "Followers". */
    label: string;
    /** A line under the caption, such as "Last 30 days"; it describes the chart. */
    subtitle?: string;
    /** Renders the caption as a heading of this level, so the chart joins the page outline. */
    headingLevel?: HeadingLevel;
    /**
     * 1 to 3 series. Each after the first adds a dash or pattern and a marker shape to its colour. Give a range's x
     * values with `y: null` where a reading is missing, so the axis spans the whole range.
     */
    series: readonly ChartSeries[];
    /** Words for an x value: an axis tick, a table row, the readout and the callout, such as "12 Dec". */
    formatX: (x: Date | number) => string;
    /** Words for a value: an axis tick, a table cell, the readout and the callout, such as "1,204". */
    formatY: (y: number) => string;
    /** Words for a missing reading in the table and the readout, such as "No data". Default: an empty cell. */
    missingLabel?: string;
    /** The header of the table's x column, such as "Day". */
    xLabel: string;
    /** What the values count, shown above the plot, such as "Followers, count". */
    yLabel?: string;
    /** Shown in place of the plot when no series has a reading. */
    emptyLabel: string;
    /** The toggle's words while the chart shows, such as "Show as table". */
    tableLabel: string;
    /** The toggle's words while the table shows, such as "Show as chart". */
    chartLabel: string;
    /**
     * For a phone's first screen: the toggle sits at the end of the caption row rather than on its own row, and the
     * readout takes one line where the chart is wide enough, and all its lines in a narrow chart; no words are cut.
     */
    compact?: boolean;
    /**
     * While the data loads: words such as "Loading followers", announced as a status. The chart keeps its caption and
     * holds the plot's place with a placeholder of the same size, marked busy, so nothing shifts when the data arrives.
     */
    loading?: string;
    className?: string;
    ref?: Ref<HTMLElement>;
};
/**
 * Values over time or a numeric x as 1 to 3 lines. The markup is complete without script: axes, the readout and the
 * callout are HTML that grows with the text; the lines are a stretched SVG whose strokes keep their width and break
 * at missing readings; hovering a column shows its readout in a reserved row above the plot (the latest reading by
 * default); one series labels its last reading; and a native toggle swaps the plot for a table of the values.
 */
export declare function LineChart(props: ChartProps): import("react").JSX.Element;
/**
 * One bar per x value from zero on a linear, uncapped axis, for 1 to 3 series side by side; a 0 is a baseline tick
 * and a missing reading draws nothing. One series labels its highest bar with its value and x. Otherwise as LineChart.
 */
export declare function BarChart(props: ChartProps): import("react").JSX.Element;
