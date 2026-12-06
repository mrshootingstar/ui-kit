import type { ReactNode } from 'react';
import { Link as AriaLink, VisuallyHidden } from 'react-aria-components';
import { Placeholder } from '../../internal';
import type { DataTableSortLabels, DataTableSpan, DataTableStackedRole } from './types';

/** The parts of a column a card reads; `DataTableColumn` fits it. */
type StackedColumn<T> = { key: string; header: ReactNode; numeric?: boolean; render?: (row: T) => ReactNode; stackedRole?: DataTableStackedRole };
type StackedSort = { column: string; direction: 'ascending' | 'descending' };

export type StackedProps<T extends object> = {
  caption: string;
  columns: readonly StackedColumn<T>[];
  rows: readonly T[];
  /** Placeholder cards shown before the rows, while they load. */
  placeholders?: number;
  idOf: (row: T, index: number) => string | number;
  contentOf: (row: T, column: StackedColumn<T>) => ReactNode;
  rowHref?: (row: T) => string;
  currentRowId?: string | number;
  /** The row's valid span, if any: its columns give way to one line. */
  spanOf: (row: T) => DataTableSpan | undefined;
  sortDescriptor?: StackedSort;
  sortLabels: DataTableSortLabels;
  /** `grouped`: lines, then figures with the sorted one first; `columns`: the columns' own order. */
  order: 'grouped' | 'columns';
};

/** A value with nothing to show: its field, label included, is left off the card. */
const isEmpty = (content: ReactNode) => content === null || content === undefined || content === '' || typeof content === 'boolean';

export function roleOf<T>(column: StackedColumn<T>, index: number): DataTableStackedRole {
  if (column.stackedRole) return column.stackedRole;
  if (index === 0) return 'title';
  return column.numeric ? 'figure' : 'line';
}

/** One card per row: the title column, then the lines, then the figures with the sorted one first. */
export function Stacked<T extends object>({ caption, columns, rows, placeholders = 0, idOf, contentOf, rowHref, currentRowId, spanOf, sortDescriptor, sortLabels, order }: StackedProps<T>) {
  const roles = columns.map((column, index) => ({ column, role: roleOf(column, index) }));
  const title = roles.find((entry) => entry.role === 'title')?.column ?? columns[0];
  const lines = roles.filter((entry) => entry.role === 'line').map((entry) => entry.column);
  const sorted = sortDescriptor?.column;
  const figures = roles
    .filter((entry) => entry.role === 'figure')
    .map((entry) => entry.column)
    .sort((a, b) => Number(b.key === sorted) - Number(a.key === sorted));
  return (
    <ul className="kit-data-table__cards" aria-label={caption}>
      {Array.from({ length: placeholders }, (_, index) => (
        <li key={`placeholder-${index}`} className="kit-data-table__card" data-placeholder>
          <Placeholder className="kit-data-table__placeholder kit-data-table__card-title" />
          <Placeholder className="kit-data-table__placeholder kit-data-table__card-line" />
        </li>
      ))}
      {rows.map((row, index) => {
        const id = idOf(row, index);
        const isCurrent = currentRowId !== undefined && id === currentRowId;
        const href = rowHref?.(row);
        const heading = title ? contentOf(row, title) : null;
        const span = spanOf(row);
        const spanned = new Set(span ? columns.slice(columns.findIndex((column) => column.key === span.from), columns.findIndex((column) => column.key === span.to) + 1).map((column) => column.key) : []);
        const fields = (
          order === 'columns'
            ? roles.filter((entry) => entry.role === 'line' || entry.role === 'figure')
            : [...lines.map((column) => ({ column, role: 'line' as const })), ...figures.map((column) => ({ column, role: 'figure' as const }))]
        ).filter((entry) => !spanned.has(entry.column.key) && !isEmpty(contentOf(row, entry.column)));
        return (
          <li key={id} className="kit-data-table__card" data-current={isCurrent || undefined} data-link={href ? true : undefined}>
            {href ? (
              <AriaLink href={href} className="kit-data-table__card-title kit-data-table__card-link" aria-current={isCurrent ? 'true' : undefined}>
                {heading}
              </AriaLink>
            ) : (
              <span className="kit-data-table__card-title" aria-current={isCurrent ? 'true' : undefined}>
                {heading}
              </span>
            )}
            {span && <p className="kit-data-table__card-span">{span.content}</p>}
            {fields.length > 0 && (
              <dl className="kit-data-table__card-fields">
                {fields.map(({ column, role }) =>
                  role === 'line' ? (
                    <div key={column.key} className="kit-data-table__card-line">
                      <dt>{column.header}</dt>
                      <dd>{contentOf(row, column)}</dd>
                    </div>
                  ) : (
                    <div key={column.key} className="kit-data-table__card-figure" data-sorted={column.key === sorted || undefined}>
                      <dt>
                        {column.header}
                        {column.key === sorted && sortDescriptor && (
                          <VisuallyHidden elementType="span">{`, ${sortLabels[sortDescriptor.direction]}`}</VisuallyHidden>
                        )}
                      </dt>
                      <dd>{contentOf(row, column)}</dd>
                    </div>
                  ),
                )}
              </dl>
            )}
          </li>
        );
      })}
    </ul>
  );
}
