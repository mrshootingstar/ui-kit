import { useId, type Ref } from 'react';
import { cx } from '../../internal';
import { heatSteps, heatStep, type HeatStep } from './steps';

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
  /** The row headers, such as the weekdays. */
  rows: readonly string[];
  /** The column headers, such as the hours. */
  columns: readonly string[];
  /** One array per row, one cell per column. */
  cells: readonly (readonly HeatGridCell[])[];
  /** Words for a value at a step's edge, in the legend, such as "12". */
  formatValue: (value: number) => string;
  /** The legend's heading, such as "Average engagement". */
  legendLabel: string;
  /** The legend's words for cells with no data, such as "No data"; the legend lists them when there are any. */
  missingLabel?: string;
  /**
   * The header of a folded run of two or more rows with no data at all, such as "00–05, no data". Without it no
   * rows fold. It applies to the rows as shown, so in the turned form it folds runs of empty columns.
   */
  emptyRunLabel?: (from: string, to: string) => string;
  className?: string;
  ref?: Ref<HTMLElement>;
};

type Line = { kind: 'row'; header: string; cells: (HeatGridCell | undefined)[] } | { kind: 'fold'; header: string };

/** The rows as shown: each with its header and cells, runs of empty rows folded when `emptyRunLabel` is given. */
function linesOf(headers: readonly string[], cellAt: (row: number, column: number) => HeatGridCell | undefined, width: number, emptyRunLabel: HeatGridProps['emptyRunLabel']): Line[] {
  const rows = headers.map((header, row) => ({ header, cells: Array.from({ length: width }, (_, column) => cellAt(row, column)) }));
  const empty = (row: (typeof rows)[number]) => row.cells.every((cell) => cell?.value == null);
  const lines: Line[] = [];
  for (let index = 0; index < rows.length; ) {
    let end = index;
    while (emptyRunLabel && end + 1 < rows.length && empty(rows[index]!) && empty(rows[end + 1]!)) end += 1;
    if (end > index) lines.push({ kind: 'fold', header: emptyRunLabel!(rows[index]!.header, rows[end]!.header) });
    else lines.push({ kind: 'row', ...rows[index]! });
    index = end + 1;
  }
  return lines;
}

function Table({ form, headers, lines, labelId, legendId, steps }: { form: 'wide' | 'turned'; headers: readonly string[]; lines: Line[]; labelId: string; legendId: string; steps: HeatStep[] }) {
  return (
    <table className="kit-heat-grid__table" data-form={form} aria-labelledby={labelId} aria-describedby={legendId}>
      <thead>
        <tr>
          <td />
          {headers.map((header, index) => (
            <th key={index} scope="col" className="kit-heat-grid__header">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {lines.map((line, index) => (
          <tr key={index}>
            <th scope="row" className="kit-heat-grid__header">
              {line.header}
            </th>
            {line.kind === 'fold' ? (
              <td className="kit-heat-grid__cell" data-step="empty" data-fold colSpan={headers.length} />
            ) : (
              line.cells.map((cell, column) => (
                <td key={column} className="kit-heat-grid__cell" data-step={heatStep(cell?.value ?? null, steps)} data-marked={cell?.marked || undefined}>
                  {cell?.label ?? ''}
                </td>
              ))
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
export function HeatGrid({ label, rows, columns, cells, formatValue, legendLabel, missingLabel, emptyRunLabel, className, ref }: HeatGridProps) {
  const labelId = useId();
  const legendId = useId();
  const values = cells.flatMap((row) => row.map((cell) => cell.value).filter((value): value is number => value !== null));
  const steps = heatSteps(Math.max(0, ...values));
  const hasMissing = rows.some((_, row) => columns.some((__, column) => cells[row]?.[column]?.value == null));
  const turns = columns.length > rows.length;

  return (
    <figure ref={ref} className={cx('kit-heat-grid', className)} data-turns={turns || undefined} aria-labelledby={labelId}>
      <figcaption id={labelId} className="kit-heat-grid__label">
        {label}
      </figcaption>
      <div className="kit-heat-grid__scroll" role="region" aria-labelledby={labelId} tabIndex={0}>
        <Table form="wide" headers={columns} lines={linesOf(rows, (row, column) => cells[row]?.[column], columns.length, emptyRunLabel)} labelId={labelId} legendId={legendId} steps={steps} />
        {turns && (
          <Table form="turned" headers={rows} lines={linesOf(columns, (column, row) => cells[row]?.[column], rows.length, emptyRunLabel)} labelId={labelId} legendId={legendId} steps={steps} />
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
          {steps.map((step) => (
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
