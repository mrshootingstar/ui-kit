import { type Ref } from 'react';
import { type HeadingLevel } from '../../internal';
export type HeatGridCell = {
    /** The value: 0 takes the lowest step; `null` means no data and draws differently from 0. */
    value: number | null;
    /** The words shown in the cell, such as "42" or "–", so no value relies on its colour. */
    label: string;
    /** Marks the cell, such as a best time, with an outline as well as its words. */
    marked?: boolean;
};
export type HeatGridProps = {
    /** The grid's visible caption and accessible name, such as "Average engagement by hour". */
    label: string;
    /** A line under the caption, such as "Last 4 weeks"; it describes the grid. */
    subtitle?: string;
    /** Renders the caption as a heading of this level, so the grid joins the page outline. */
    headingLevel?: HeadingLevel;
    /** The row headers, such as the weekdays. */
    rows: readonly string[];
    /** The column headers, such as the hours. */
    columns: readonly string[];
    /** Short row headers shown in place of `rows`, such as "Mo" for "Monday"; assistive technology reads `rows`. */
    shortRows?: readonly string[];
    /** Short column headers shown in place of `columns`; assistive technology reads `columns`. */
    shortColumns?: readonly string[];
    /**
     * Shows the words of every nth column header only, from the first, such as 3 for every third hour, so a wide grid
     * reads cleanly. The other headers keep their words for assistive technology. It applies to the wide form only; in
     * the turned form every row header shows its words.
     */
    columnLabelEvery?: number;
    /**
     * While the data loads: words such as "Loading activity", announced as a status. The grid keeps its caption and
     * headers, its cells pulse as placeholders and its legend keeps its room unseen, marked busy, so nothing shifts.
     */
    loading?: string;
    /**
     * `all` shows every cell's words; `marked` shows them on marked cells only, the rest keeping them for assistive
     * technology, so the cells can be narrower. Default `all`.
     */
    figures?: 'all' | 'marked';
    /** One array per row, one cell per column. */
    cells: readonly (readonly HeatGridCell[])[];
    /** Words for a value at a step's edge, in the legend, such as "12". */
    formatValue: (value: number) => string;
    /** The legend's heading, such as "Average engagement". */
    legendLabel: string;
    /** The legend's words for cells with no data, such as "No data"; the legend lists them when there are any. */
    missingLabel?: string;
    /**
     * The words of a folded run of two or more rows with no data at all, such as "00–05, no data", given the full
     * labels of its first and last row. Without it no rows fold. The words span the whole row. It applies to the rows
     * as shown, so in the turned form it folds runs of empty columns.
     */
    emptyRunLabel?: (from: string, to: string) => string;
    className?: string;
    ref?: Ref<HTMLElement>;
};
/**
 * Values over two dimensions, such as weekday by hour, as a native table. Every cell shows its value in words and
 * takes one of five steps of one hue as reinforcement (primary mixed into the top surface tier, further from the
 * surface for a higher value); a cell with no data is drawn apart from 0, and a marked cell adds an outline. A grid
 * with more columns than rows turns in a narrow container, so its columns become rows. A wide grid scrolls inside
 * its own region; the legend names each step's range. Cells are not focus stops.
 */
export declare function HeatGrid({ label, subtitle, headingLevel, rows, columns, shortRows, shortColumns, columnLabelEvery, loading, figures, cells, formatValue, legendLabel, missingLabel, emptyRunLabel, className, ref }: HeatGridProps): import("react").JSX.Element;
