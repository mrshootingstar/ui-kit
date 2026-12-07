import type { ReactNode, Ref } from 'react';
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
export type DataTableSort = {
    column: string;
    direction: 'ascending' | 'descending';
};
export type { DataTableLayout, DataTableSortLabels, DataTableStackedRole } from './types';
export type { DataTableSpan } from './types';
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
/**
 * Dense records in rows and columns, one page at a time. Arrow keys move between rows and cells;
 * with `rowHref`, Enter or a press opens the row's detail view. Sorting and paging stay with the
 * caller. The table scrolls sideways inside its own region, never the page. With `layout="stacked"` (or
 * `auto` on a narrow table) each row is a card in a list: its title, lines and label-over-figure pairs; there
 * is no header, so a stacked table is sorted by a control of the caller's.
 */
export declare function DataTable<T extends object>({ caption, columns, rows, getRowId, rowHref, currentRowId, spanCell, sortDescriptor, onSortChange, pagination, layout, sortLabels, cardOrder, loading, className, ref, }: DataTableProps<T>): import("react").JSX.Element;
