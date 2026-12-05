import type { ReactNode, Ref } from 'react';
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
    /** The header sorts on press; the caller sorts the rows through `onSortChange`. */
    sortable?: boolean;
    /** Custom cell content. */
    render?: (row: T) => ReactNode;
};
export type DataTableSort = {
    column: string;
    direction: 'ascending' | 'descending';
};
/** The numbers of a page range, already formatted for the locale. */
export type DataTableRange = {
    start: string;
    end: string;
    total: string;
};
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
    /** The id (from `getRowId`) of the reader's current record: its row is marked as current. */
    currentRowId?: string | number;
    sortDescriptor?: DataTableSort;
    onSortChange?: (sort: DataTableSort) => void;
    /** Shows a footer with the range and previous and next buttons. */
    pagination?: DataTablePagination;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * Dense records in rows and columns, one page at a time. Arrow keys move between rows and cells;
 * with `rowHref`, Enter or a press opens the row's detail view. Sorting and paging stay with the
 * caller. The table scrolls sideways inside its own region, never the page.
 */
export declare function DataTable<T extends object>({ caption, columns, rows, getRowId, rowHref, currentRowId, sortDescriptor, onSortChange, pagination, className, ref, }: DataTableProps<T>): import("react").JSX.Element;
