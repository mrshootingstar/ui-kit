import type { ComponentProps, ReactNode, Ref } from 'react';
import { Cell, Column, Row, type SortDescriptor, Table, TableBody, TableHeader, useLocale, VisuallyHidden } from 'react-aria-components';
import { IconButton } from '../IconButton';
import { cx, LoadingStatus, Mark, Placeholder } from '../../internal';
import { Stacked } from './Stacked';
import type { DataTableLayout, DataTableSortLabels, DataTableStackedRole } from './types';
import type { DataTableSpan } from './types';

export type DataTableAlign = 'start' | 'end';

export type DataTableColumn<T> = {
  /** The column's id; a cell shows `row[key]` unless `render` is given. */
  key: string;
  header: ReactNode;
  /** Defaults to `end` for numeric columns and `start` otherwise. */
  align?: DataTableAlign;
  /** Tabular figures, aligned to the end. */
  numeric?: boolean;
  /** One line with an ellipsis; the full text shows on hover and on keyboard focus of the cell. */
  truncate?: boolean;
  /** The cell's text and its header wrap onto more lines rather than widening the table; the cells keep a least width. */
  wrap?: boolean;
  /** Shown on stacked cards only, never as a table column. */
  cardOnly?: boolean;
  /** The header sorts on press; the caller sorts the rows through `onSortChange`. */
  sortable?: boolean;
  /** Custom cell content. */
  render?: (row: T) => ReactNode;
  /** The column's place on a stacked card; see `DataTableStackedRole`. */
  stackedRole?: DataTableStackedRole;
};

export type DataTableSort = { column: string; direction: 'ascending' | 'descending' };

export type { DataTableLayout, DataTableSortLabels, DataTableStackedRole } from './types';
export type { DataTableSpan } from './types';

/** The numbers of a page range, already formatted for the locale. */
export type DataTableRange = { start: string; end: string; total: string };

export type DataTablePagination = {
  /** The current page, from 1. */
  page: number;
  pageSize: number;
  /** The number of rows across all pages. */
  total: number;
  onPageChange: (page: number) => void;
  /** Names the previous-page button; translate it with the rest of the UI. */
  previousLabel?: string;
  /** Names the next-page button; translate it with the rest of the UI. */
  nextLabel?: string;
  /** The range text; defaults to "1–50 of 1,318". */
  rangeLabel?: (range: DataTableRange) => string;
};

export type DataTableProps<T extends object> = {
  /** Names the table for assistive technology. */
  caption: string;
  columns: readonly DataTableColumn<T>[];
  /** The rows of the current page, in the order shown. */
  rows: readonly T[];
  /** A stable id for each row; the row's position when left out. */
  getRowId?: (row: T) => string | number;
  /** Makes each row one link to its detail view. A React Aria `RouterProvider` routes it client side. */
  rowHref?: (row: T) => string;
  /**
   * The id (from `getRowId`) of the reader's current record, such as the row whose details are open beside the
   * table: its row takes the selected fill and a start-edge bar, with `aria-current`.
   */
  currentRowId?: string | number;
  /** A row's cell across several columns, or `undefined` for none; see `DataTableSpan`. */
  spanCell?: (row: T) => DataTableSpan | undefined;
  sortDescriptor?: DataTableSort;
  onSortChange?: (sort: DataTableSort) => void;
  /** Shows a footer with the range and previous and next buttons. */
  pagination?: DataTablePagination;
  /** `table` by default; `stacked` cards; `auto` cards while the table is under 40rem wide. */
  layout?: DataTableLayout;
  /** Read after the sorted figure's label on a card: "sorted ascending" and "sorted descending" by default. */
  sortLabels?: DataTableSortLabels;
  /**
   * The order of a card's fields: `grouped` (lines, then figures with the sorted one first; the default) or
   * `columns` (the columns' own order).
   */
  cardOrder?: 'grouped' | 'columns';
  /**
   * While the rows load: words such as "Loading accounts", announced as a status. The table keeps its headers and
   * shows three placeholder rows (or cards) in place of `rows`, marked busy.
   */
  loading?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/** The placeholder rows or cards shown while the rows load. */
const placeholderRows = 3;

const defaultRange = ({ start, end, total }: DataTableRange) => `${start}–${end} of ${total}`;
const defaultSortLabels: DataTableSortLabels = { ascending: 'sorted ascending', descending: 'sorted descending' };

/**
 * React Aria's Row passes no `aria-*` attributes through, so the current row renders its own element.
 * The row props are typed for a virtualized `div` too; this table is never virtualized, so it is a `tr`.
 */
const currentRow = (props: ComponentProps<'tr'> | ComponentProps<'div'>) => (
  <tr {...(props as ComponentProps<'tr'>)} aria-current="true" />
);

/** A span's column indexes, or `null` when its keys are unknown, out of order, or include the row header. */
function spanRange(columns: readonly { key: string }[], span: DataTableSpan | undefined): { first: number; last: number } | null {
  if (!span) return null;
  const first = columns.findIndex((column) => column.key === span.from);
  const last = columns.findIndex((column) => column.key === span.to);
  return first > 0 && last >= first ? { first, last } : null;
}

const alignOf =<T,>(column: DataTableColumn<T>): DataTableAlign => column.align ?? (column.numeric ? 'end' : 'start');

function contentOf<T extends object>(row: T, column: DataTableColumn<T>): ReactNode {
  if (column.render) return column.render(row);
  const value = (row as Record<string, unknown>)[column.key];
  if (value == null || typeof value === 'boolean') return null;
  return typeof value === 'string' || typeof value === 'number' ? value : String(value);
}

function Footer({ page, pageSize, total, onPageChange, previousLabel = 'Previous page', nextLabel = 'Next page', rangeLabel = defaultRange }: DataTablePagination) {
  const { locale } = useLocale();
  const format = new Intl.NumberFormat(locale);
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  return (
    <div className="kit-data-table__footer">
      <span className="kit-data-table__range" aria-live="polite">
        {rangeLabel({ start: format.format(start), end: format.format(end), total: format.format(total) })}
      </span>
      <div className="kit-data-table__paging">
        <IconButton
          label={previousLabel}
          className="kit-data-table__previous"
          isDisabled={page <= 1}
          onPress={() => onPageChange(page - 1)}
          icon={<Mark kind="chevron" className="kit-data-table__previous-mark" />}
        />
        <IconButton
          label={nextLabel}
          className="kit-data-table__next"
          isDisabled={end >= total}
          onPress={() => onPageChange(page + 1)}
          icon={<Mark kind="chevron" className="kit-data-table__next-mark" />}
        />
      </div>
    </div>
  );
}

/**
 * Dense records in rows and columns, one page at a time. Arrow keys move between rows and cells;
 * with `rowHref`, Enter or a press opens the row's detail view. Sorting and paging stay with the
 * caller. The table scrolls sideways inside its own region, never the page. With `layout="stacked"` (or
 * `auto` on a narrow table) each row is a card in a list: its title, lines and label-over-figure pairs; there
 * is no header, so a stacked table is sorted by a control of the caller's.
 */
export function DataTable<T extends object>({
  caption,
  columns,
  rows,
  getRowId,
  rowHref,
  currentRowId,
  spanCell,
  sortDescriptor,
  onSortChange,
  pagination,
  layout = 'table',
  sortLabels = defaultSortLabels,
  cardOrder = 'grouped',
  loading,
  className,
  ref,
}: DataTableProps<T>) {
  const isLoading = loading !== undefined;
  const idOf = (row: T, index: number) => (getRowId ? getRowId(row) : index);
  const tableColumns = columns.filter((column) => !column.cardOnly);
  const validSpan = (row: T) => {
    const span = spanCell?.(row);
    return spanRange(tableColumns, span) ? span : undefined;
  };
  return (
    <div ref={ref} className={cx('kit-data-table', className)} data-layout={layout} data-loading={isLoading || undefined} aria-busy={isLoading || undefined}>
      {isLoading && <LoadingStatus words={loading} />}
      {layout !== 'table' && (
        <Stacked
          caption={caption}
          columns={columns}
          rows={isLoading ? [] : rows}
          placeholders={isLoading ? placeholderRows : 0}
          idOf={idOf}
          contentOf={contentOf}
          rowHref={rowHref}
          currentRowId={currentRowId}
          spanOf={validSpan}
          sortDescriptor={sortDescriptor}
          sortLabels={sortLabels}
          order={cardOrder}
        />
      )}
      {layout !== 'stacked' && (
      <div className="kit-data-table__scroller">
        <Table
          aria-label={caption}
          className="kit-data-table__table"
          sortDescriptor={sortDescriptor}
          onSortChange={onSortChange && ((sort: SortDescriptor) => onSortChange({ column: String(sort.column), direction: sort.direction }))}
        >
          <TableHeader className="kit-data-table__head">
            {tableColumns.map((column, index) => (
              <Column
                key={column.key}
                id={column.key}
                isRowHeader={index === 0}
                allowsSorting={column.sortable}
                className="kit-data-table__column"
                data-align={alignOf(column)}
                data-wrap={column.wrap || undefined}
              >
                <span className="kit-data-table__column-content">
                  <span className="kit-data-table__column-label">{column.header}</span>
                  {column.sortable && <Mark kind="chevron" className="kit-data-table__sort-mark" />}
                </span>
              </Column>
            ))}
          </TableHeader>
          <TableBody className="kit-data-table__body">
            {isLoading &&
              Array.from({ length: placeholderRows }, (_, index) => (
                <Row key={`placeholder-${index}`} id={`placeholder-${index}`} className="kit-data-table__row" data-placeholder>
                  <Cell className="kit-data-table__cell" colSpan={tableColumns.length}>
                    <Placeholder className="kit-data-table__placeholder" />
                    <VisuallyHidden elementType="span">{loading}</VisuallyHidden>
                  </Cell>
                </Row>
              ))}
            {(isLoading ? [] : rows).map((row, rowIndex) => {
              const id = idOf(row, rowIndex);
              const isCurrent = currentRowId !== undefined && id === currentRowId;
              const span = validSpan(row);
              const range = spanRange(tableColumns, span);
              return (
                <Row
                  key={id}
                  id={id}
                  href={rowHref?.(row)}
                  className="kit-data-table__row"
                  data-current={isCurrent || undefined}
                  render={isCurrent ? currentRow : undefined}
                >
                  {tableColumns.map((column, index) => {
                    if (range && index > range.first && index <= range.last) return null;
                    if (range && index === range.first) {
                      return (
                        <Cell key={column.key} className="kit-data-table__cell" colSpan={range.last - range.first + 1} data-span>
                          {span!.content}
                        </Cell>
                      );
                    }
                    const content = contentOf(row, column);
                    return (
                      <Cell
                        key={column.key}
                        className="kit-data-table__cell"
                        data-align={alignOf(column)}
                        data-numeric={column.numeric || undefined}
                        data-truncate={column.truncate || undefined}
                        data-wrap={column.wrap || undefined}
                      >
                        {column.truncate
                          ? ({ isHovered, isFocusVisible }) => (
                              <>
                                <span className="kit-data-table__text">{content}</span>
                                {(isHovered || isFocusVisible) && (
                                  <span className="kit-data-table__reveal" aria-hidden="true">
                                    {content}
                                  </span>
                                )}
                              </>
                            )
                          : content}
                      </Cell>
                    );
                  })}
                </Row>
              );
            })}
          </TableBody>
        </Table>
      </div>
      )}
      {pagination && <Footer {...pagination} />}
    </div>
  );
}
