/**
 * `table` rows and columns; `stacked` one card per row; `auto` stacked while the table's own width is under
 * 40rem (640px at default text, so larger text stacks sooner) and a table above it.
 */
export type DataTableLayout = 'table' | 'stacked' | 'auto';
/**
 * A column's place on a stacked card: the `title` (the first column by default), a `line` (other text columns),
 * a `figure`, a label over a number (numeric columns), or `hidden`.
 */
export type DataTableStackedRole = 'title' | 'line' | 'figure' | 'hidden';
/** The words read after the sorted figure's label on a stacked card; translate them with the rest of the UI. */
export type DataTableSortLabels = {
    ascending: string;
    descending: string;
};
