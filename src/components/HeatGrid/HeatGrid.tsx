import { useId, type Ref } from 'react';
import { VisuallyHidden } from 'react-aria-components';
import { Caption, cx, type HeadingLevel, LoadingStatus } from '../../internal';
import { heatSteps, heatStep, type HeatStep } from './steps';

export type HeatGridCell = {
  /** The value: 0 takes the lowest step; `null` means no data and draws differently from 0. */
  value: number | null;
  /** The words shown in the cell, such as "42" or "–", so no value relies on its colour. */
  label: string;
  /** Marks the cell, such as a best time, with an outline as well as its words. */
  marked?: boolean;
};

/** A header's full words, and the short words shown in their place when given; assistive technology reads the full ones. */
type HeatGridHeader = { label: string; short?: string };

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

type Line = { kind: 'row'; header: HeatGridHeader; cells: (HeatGridCell | undefined)[] } | { kind: 'fold'; header: string };

const headersOf = (labels: readonly string[], shorts: readonly string[] | undefined): HeatGridHeader[] =>
  labels.map((label, index) => ({ label, short: shorts?.[index] }));

function HeaderWords({ header, hidden }: { header: HeatGridHeader; hidden?: boolean }) {
  if (hidden) return <VisuallyHidden elementType="span">{header.label}</VisuallyHidden>;
  if (!header.short) return header.label;
  return (
    <>
      <span aria-hidden="true">{header.short}</span>
      <VisuallyHidden elementType="span">{header.label}</VisuallyHidden>
    </>
  );
}

/** The rows as shown: each with its header and cells, runs of empty rows folded when `emptyRunLabel` is given. */
function linesOf(headers: readonly HeatGridHeader[], cellAt: (row: number, column: number) => HeatGridCell | undefined, width: number, emptyRunLabel: HeatGridProps['emptyRunLabel']): Line[] {
  const rows = headers.map((header, row) => ({ header, cells: Array.from({ length: width }, (_, column) => cellAt(row, column)) }));
  const empty = (row: (typeof rows)[number]) => row.cells.every((cell) => cell?.value == null);
  const lines: Line[] = [];
  for (let index = 0; index < rows.length; ) {
    let end = index;
    while (emptyRunLabel && end + 1 < rows.length && empty(rows[index]!) && empty(rows[end + 1]!)) end += 1;
    if (end > index) lines.push({ kind: 'fold', header: emptyRunLabel!(rows[index]!.header.label, rows[end]!.header.label) });
    else lines.push({ kind: 'row', ...rows[index]! });
    index = end + 1;
  }
  return lines;
}

function Table({ form, headers, lines, labelId, legendId, steps, figures, labelEvery = 1 }: { form: 'wide' | 'turned'; headers: readonly HeatGridHeader[]; lines: Line[]; labelId: string; legendId: string; steps: HeatStep[]; figures: 'all' | 'marked'; labelEvery?: number }) {
  return (
    <table className="kit-heat-grid__table" data-form={form} aria-labelledby={labelId} aria-describedby={legendId}>
      <thead>
        <tr>
          <td />
          {headers.map((header, index) => (
            <th key={index} scope="col" className="kit-heat-grid__header">
              <HeaderWords header={header} hidden={index % labelEvery !== 0} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {lines.map((line, index) => (
          <tr key={index}>
            {line.kind === 'fold' ? (
              <th scope="row" className="kit-heat-grid__header kit-heat-grid__fold" data-step="empty" data-fold colSpan={headers.length + 1}>
                {line.header}
              </th>
            ) : (
              <>
                <th scope="row" className="kit-heat-grid__header">
                  <HeaderWords header={line.header} />
                </th>
                {line.cells.map((cell, column) => {
                  const shown = figures === 'all' || cell?.marked;
                  return (
                    <td key={column} className="kit-heat-grid__cell" data-step={heatStep(cell?.value ?? null, steps)} data-marked={cell?.marked || undefined}>
                      {shown ? (cell?.label ?? '') : <VisuallyHidden elementType="span">{cell?.label ?? ''}</VisuallyHidden>}
                    </td>
                  );
                })}
              </>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * Values over two dimensions, such as weekday by hour, as a native table. Every cell shows its value in words and
 * takes one of five steps of one hue as reinforcement (primary mixed into the top surface tier, further from the
 * surface for a higher value); a cell with no data is drawn apart from 0, and a marked cell adds an outline. A grid
 * with more columns than rows turns in a narrow container, so its columns become rows. A wide grid scrolls inside
 * its own region; the legend names each step's range. Cells are not focus stops.
 */
export function HeatGrid({ label, subtitle, headingLevel, rows, columns, shortRows, shortColumns, columnLabelEvery, loading, figures = 'all', cells, formatValue, legendLabel, missingLabel, emptyRunLabel, className, ref }: HeatGridProps) {
  const labelId = useId();
  const subtitleId = useId();
  const legendId = useId();
  const values = cells.flatMap((row) => row.map((cell) => cell.value).filter((value): value is number => value !== null));
  const steps = heatSteps(Math.max(0, ...values));
  const hasZero = values.some((value) => !(value > 0));
  const hasMissing = rows.some((_, row) => columns.some((__, column) => cells[row]?.[column]?.value == null));
  const turns = columns.length > rows.length;
  const cellAt = (row: number, column: number) => (loading === undefined ? cells[row]?.[column] : undefined);
  const rowHeaders = headersOf(rows, shortRows);
  const columnHeaders = headersOf(columns, shortColumns);

  return (
    <figure
      ref={ref}
      className={cx('kit-heat-grid', className)}
      data-turns={turns || undefined}
      data-figures={figures}
      data-loading={loading !== undefined || undefined}
      aria-busy={loading !== undefined || undefined}
      aria-labelledby={labelId}
      aria-describedby={subtitle ? subtitleId : undefined}
    >
      <Caption id={labelId} label={label} subtitle={subtitle} subtitleId={subtitleId} headingLevel={headingLevel} block="kit-heat-grid" />
      {loading !== undefined && <LoadingStatus words={loading} />}
      <div className="kit-heat-grid__scroll" role="region" aria-labelledby={labelId} tabIndex={0}>
        <Table form="wide" labelEvery={Math.max(1, Math.floor(columnLabelEvery ?? 1))} headers={columnHeaders} lines={linesOf(rowHeaders, (row, column) => cellAt(row, column), columns.length, loading === undefined ? emptyRunLabel : undefined)} labelId={labelId} legendId={legendId} steps={steps} figures={figures} />
        {turns && (
          <Table form="turned" headers={rowHeaders} lines={linesOf(columnHeaders, (column, row) => cellAt(row, column), rows.length, loading === undefined ? emptyRunLabel : undefined)} labelId={labelId} legendId={legendId} steps={steps} figures={figures} />
        )}
      </div>
      <div className="kit-heat-grid__legend" id={legendId}>
        <span className="kit-heat-grid__legend-label">{legendLabel}</span>
        <ul className="kit-heat-grid__keys">
          {hasMissing && missingLabel && (
            <li className="kit-heat-grid__key-item">
              <span className="kit-heat-grid__key" data-step="empty" aria-hidden="true" />
              {missingLabel}
            </li>
          )}
          {steps.filter((step) => step.step !== 'none' || hasZero).map((step) => (
            <li key={step.step} className="kit-heat-grid__key-item">
              <span className="kit-heat-grid__key" data-step={step.step} aria-hidden="true" />
              {legendWords(step, formatValue)}
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

function legendWords(step: HeatStep, formatValue: (value: number) => string) {
  return step.from === step.to ? formatValue(step.from) : `${formatValue(step.from)}–${formatValue(step.to)}`;
}
