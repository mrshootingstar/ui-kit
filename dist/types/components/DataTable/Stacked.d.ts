import type { ReactNode } from 'react';
import type { DataTableSortLabels, DataTableSpan, DataTableStackedRole } from './types';
/** The parts of a column a card reads; `DataTableColumn` fits it. */
type StackedColumn<T> = {
    key: string;
    header: ReactNode;
    numeric?: boolean;
    render?: (row: T) => ReactNode;
    stackedRole?: DataTableStackedRole;
};
type StackedSort = {
    column: string;
    direction: 'ascending' | 'descending';
};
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
export declare function roleOf<T>(column: StackedColumn<T>, index: number): DataTableStackedRole;
/** One card per row: the title column, then the lines, then the figures with the sorted one first. */
export declare function Stacked<T extends object>({ caption, columns, rows, placeholders, idOf, contentOf, rowHref, currentRowId, spanOf, sortDescriptor, sortLabels, order }: StackedProps<T>): import("react").JSX.Element;
export {};
