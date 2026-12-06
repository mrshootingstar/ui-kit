import type { Meta, StoryObj } from '@storybook/react-vite';
import { useMemo, useState } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { DataTable, type DataTableColumn, type DataTableProps, type DataTableSort } from './DataTable';

const docs = `
Dense records in rows and columns on React Aria \`Table\`. The header sits on a surface-container tier, rows are split by a divider, and numeric columns use tabular figures aligned to the end. Arrow keys move between rows and cells; Home and End jump to the ends. The table scrolls sideways inside its own region, so the page never does, even at 200% text.

**Props:** \`caption\` (required; the table's accessible name), \`columns\`, \`rows\` (the current page), \`getRowId(row)\` (default: the row's position), \`rowHref(row)\`, \`currentRowId\` (an id from \`getRowId\`), \`spanCell(row)\` (\`{ from, to, content }\` or \`undefined\`), \`sortDescriptor\` (\`{ column, direction }\`), \`onSortChange(sort)\`, \`pagination\`, \`layout\` (\`table\` | \`stacked\` | \`auto\`), \`sortLabels\`, \`cardOrder\` (\`grouped\` | \`columns\`), \`loading\` (words such as "Loading entries": the table is busy, its words a status, its headers stay and three pulsing placeholder rows or cards stand in for \`rows\`, still under reduced motion; hook \`[data-loading]\`, rows \`[data-placeholder]\`), \`className\`, \`ref\`. A column also takes \`wrap\` and \`cardOnly\`.

**Columns:** \`{ key, header, align?, numeric?, truncate?, sortable?, render?(row), stackedRole? }\`. A cell shows \`row[key]\` unless \`render\` is given; format numbers and dates before passing them. \`align\` is \`start\` | \`end\` (default \`end\` for \`numeric\`, else \`start\`). The first column is the row header.

**Sorting:** controlled by the caller; the kit never sorts data. A \`sortable\` header sorts on press or Enter and reports \`onSortChange({ column, direction })\`; the sorted header shows a direction mark and a bolder label as well as its colour, and carries \`aria-sort\`.

**Row links:** with \`rowHref\`, each row is one link to its detail view: a press, or Enter on a focused row or cell, opens it. Hover and press show a state layer. An app-wide React Aria \`RouterProvider\` routes it client side.

**Current row:** \`currentRowId\` marks the reader's current record (the one they are working in): the row gets \`aria-current="true"\` and \`[data-current]\`, the selected-row container tier with its on-container label colour, and a start-edge bar in secondary (on the inline start, so it flips in right-to-left). Use it for the row whose details are open beside the table. It is a marker, not a multiple selection.

**Spanning cell:** \`spanCell(row)\` returns \`{ from, to, content }\` to merge that row's columns from \`from\` to \`to\` (keys, inclusive) into one cell (\`colSpan\`, \`[data-span]\`), such as "Not available for this network" across the figures; the row header stays. A span with unknown or reversed keys, or one that starts at the row header, is ignored. On a stacked card the spanned columns give way to one line, \`kit-data-table__card-span\`.

**Truncation:** \`truncate\` cuts the cell to one line with an ellipsis. The full text shows over the cell on hover (after a short delay) and at once when the cell has keyboard focus (arrow right into a row). The cell's own text stays whole in the DOM, so screen readers hear it all; the visible copy is \`aria-hidden\`. The kit \`Tooltip\` is not used because grid cells take focus from the table's keyboard navigation rather than from a focusable trigger, and a \`title\` attribute never appears on keyboard focus.

**Wrapping and card-only columns:** a column with \`wrap\` lets its text take more lines (at least \`--kit-comp-data-table-wrap-min-width\`, 10rem) rather than widening the table; its cells have \`[data-wrap]\`. A column with \`cardOnly\` shows on stacked cards only. A wrapping column's header wraps too. On a card, a field whose value is empty (\`null\`, \`undefined\`, \`''\` or a boolean) is left out, label included. \`cardOrder="columns"\` lays a card's fields in the columns' own order, rather than lines then figures with the sorted one first (\`grouped\`, the default).

**Stacked layout:** \`layout="stacked"\` shows each row as a card in a list; \`layout="auto"\` does so while the table's own width is under 40rem (640px at default text, so larger text stacks sooner) and shows the table above it. A column's \`stackedRole\` places it: \`title\` (the first column by default; the card's one link with \`rowHref\`, stretched over the whole card), \`line\` (other text columns: label then text), \`figure\` (numeric columns: a label over a tabular number, in columns that wrap) or \`hidden\`. The sorted column's figure comes first on a filled container, and its label is followed by a hidden "sorted ascending" or "sorted descending" (\`sortLabels\`, translate it). Cards have no header, so sort a stacked table with a control of your own. The current row's card gets \`aria-current\` on its title, the selected tier and a start-edge bar. Classes \`kit-data-table__cards\`, \`kit-data-table__card\`, \`kit-data-table__card-title\`, \`kit-data-table__card-link\`, \`kit-data-table__card-fields\`, \`kit-data-table__card-line\`, \`kit-data-table__card-figure\`; hooks root \`[data-layout]\`, card \`[data-current]\`, \`[data-link]\`, figure \`[data-sorted]\`; tokens \`--kit-comp-data-table-cards-*\`, \`--kit-comp-data-table-card-*\`, \`--kit-comp-data-table-sorted-figure-*\`.

**Pagination:** \`{ page (from 1), pageSize, total, onPageChange(page), previousLabel?, nextLabel?, rangeLabel?({ start, end, total }) }\`. The footer shows the range (default "1–50 of 1,318", numbers formatted for the locale and announced politely when they change) and previous and next IconButtons, disabled at the ends. Defaults: \`previousLabel\` "Previous page", \`nextLabel\` "Next page"; translate them with the rest of the UI.

**Classes:** \`kit-data-table\`, \`kit-data-table__scroller\`, \`kit-data-table__table\`, \`kit-data-table__head\`, \`kit-data-table__column\`, \`kit-data-table__column-content\`, \`kit-data-table__column-label\`, \`kit-data-table__sort-mark\`, \`kit-data-table__body\`, \`kit-data-table__row\`, \`kit-data-table__cell\`, \`kit-data-table__text\`, \`kit-data-table__reveal\`, \`kit-data-table__footer\`, \`kit-data-table__range\`, \`kit-data-table__paging\`, \`kit-data-table__previous\`, \`kit-data-table__next\`, \`kit-data-table__previous-mark\`, \`kit-data-table__next-mark\`.

**State hooks:** column \`[data-align]\` (\`start\` | \`end\`), \`[data-allows-sorting]\`, \`[data-sort-direction]\` (\`ascending\` | \`descending\`), \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`; row \`[data-current]\`, \`[data-hovered]\`, \`[data-pressed]\` (linked rows), \`[data-focus-visible]\`; cell \`[data-align]\`, \`[data-numeric]\`, \`[data-span]\`, \`[data-wrap]\`, \`[data-truncate]\`, \`[data-focus-visible]\`.

**Custom properties:** \`--kit-comp-data-table-container\`, \`--kit-comp-data-table-shape\`, \`--kit-comp-data-table-divider\`, \`--kit-comp-data-table-divider-width\`, \`--kit-comp-data-table-padding-block\`, \`--kit-comp-data-table-padding-inline\`, \`--kit-comp-data-table-header-container\`, \`--kit-comp-data-table-header-label\`, \`--kit-comp-data-table-header-*\` (type, with \`-width\`), \`--kit-comp-data-table-sorted-label\`, \`--kit-comp-data-table-sorted-weight\`, \`--kit-comp-data-table-sort-gap\`, \`--kit-comp-data-table-cell-label\`, \`--kit-comp-data-table-cell-*\` (type), \`--kit-comp-data-table-truncate-max-width\`, \`--kit-comp-data-table-current-row-container\`, \`--kit-comp-data-table-current-row-label\`, \`--kit-comp-data-table-current-row-edge\`, \`--kit-comp-data-table-current-row-edge-width\`, \`--kit-comp-data-table-reveal-container\`, \`--kit-comp-data-table-reveal-label\`, \`--kit-comp-data-table-reveal-elevation\`, \`--kit-comp-data-table-reveal-max-width\`, \`--kit-comp-data-table-reveal-delay\`, \`--kit-comp-data-table-footer-container\`, \`--kit-comp-data-table-footer-label\`, \`--kit-comp-data-table-footer-gap\`, \`--kit-comp-data-table-footer-*\` (type).
`;

type Entry = { id: string; title: string; date: string; amount: number; status: string; note: string };

const titles = ['Sample entry', 'Placeholder record', 'Example item', 'Test line', 'Draft record'];
const statuses = ['Open', 'Closed', 'Pending'];

const entries: Entry[] = Array.from({ length: 128 }, (_, index) => ({
  id: `entry-${index + 1}`,
  title: `${titles[index % titles.length]} ${index + 1}`,
  date: `2026-${String((index % 12) + 1).padStart(2, '0')}-${String((index % 27) + 1).padStart(2, '0')}`,
  amount: ((index * 7919) % 100000) / 100,
  status: statuses[index % statuses.length]!,
  note: index % 3 === 0 ? 'A longer placeholder note that runs past the width of its column and is cut to one line' : 'Short note',
}));

const money = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 });

const columns: DataTableColumn<Entry>[] = [
  { key: 'title', header: 'Title', sortable: true },
  { key: 'date', header: 'Date', sortable: true },
  { key: 'note', header: 'Note', truncate: true },
  { key: 'status', header: 'Status' },
  { key: 'amount', header: 'Amount', numeric: true, sortable: true, render: (row) => money.format(row.amount) },
];

function sorted(rows: readonly Entry[], sort: DataTableSort) {
  const key = sort.column as keyof Entry;
  const order = [...rows].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
  return sort.direction === 'ascending' ? order : order.reverse();
}

function PagedTable({ pageSize = 10, rowHref }: { pageSize?: number; rowHref?: DataTableProps<Entry>['rowHref'] }) {
  const [sort, setSort] = useState<DataTableSort>({ column: 'date', direction: 'descending' });
  const [page, setPage] = useState(1);
  const pageRows = useMemo(() => sorted(entries, sort).slice((page - 1) * pageSize, page * pageSize), [sort, page, pageSize]);
  return (
    <DataTable
      caption="Entries"
      columns={columns}
      rows={pageRows}
      getRowId={(row) => row.id}
      rowHref={rowHref}
      sortDescriptor={sort}
      onSortChange={(next) => {
        setSort(next);
        setPage(1);
      }}
      pagination={{ page, pageSize, total: entries.length, onPageChange: setPage }}
    />
  );
}

const meta = {
  title: 'Components/DataTable',
  component: DataTable,
  tags: ['autodocs'],
  args: { caption: 'Entries', columns: columns as DataTableColumn<object>[], rows: entries.slice(0, 5) },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__stack"><Story /></div>],
} satisfies Meta<DataTableProps<object>>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A plain table: header, rows, numeric end alignment and a truncated column. */
export const Basic: Story = {
  render: () => <DataTable caption="Entries" columns={columns} rows={entries.slice(0, 5)} getRowId={(row) => row.id} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('grid', { name: 'Entries' })).toBeInTheDocument();
    await expect(canvas.getByRole('gridcell', { name: '0.00' })).toHaveAttribute('data-numeric', 'true');
  },
};

/** While the rows load: the headers stay, three placeholder rows (or cards) pulse, the table is busy. */
export const Loading: Story = {
  parameters: { wide: true },
  render: () => (
    <div style={{ display: 'grid', gap: '2rem' }}>
      <DataTable caption="Entries" columns={columns} rows={[]} getRowId={(row) => row.id} loading="Loading entries" />
      <div style={{ maxInlineSize: '22rem' }}>
        <DataTable caption="Accounts" columns={accountColumns} rows={[]} getRowId={(row) => row.id} layout="stacked" loading="Loading accounts" />
      </div>
    </div>
  ),
};

/** Sorting and paging owned by the story, as a caller would. */
export const SortedAndPaged: Story = {
  render: () => <PagedTable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('1–10 of 128')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
    await expect(canvas.getByText('11–20 of 128')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('columnheader', { name: 'Amount' }));
    await expect(canvas.getByRole('columnheader', { name: 'Amount' })).toHaveAttribute('aria-sort', 'ascending');
    await expect(canvas.getByText('1–10 of 128')).toBeInTheDocument();
  },
};

/** Each row is one link to its detail view. */
export const RowLinks: Story = {
  render: () => <PagedTable pageSize={5} rowHref={(row) => `#${row.id}`} />,
};

/** Hovering a truncated cell, or arrowing into it, shows its full text over the cell. */
export const Truncated: Story = {
  render: () => <DataTable caption="Entries" columns={columns} rows={entries.slice(0, 4)} getRowId={(row) => row.id} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const note = canvas.getAllByRole('gridcell', { name: entries[0]!.note })[0]!;
    await userEvent.hover(note);
    await expect(note.querySelector('.kit-data-table__reveal')).toHaveTextContent(entries[0]!.note);
  },
};

/** A short line-item table inside a detail view, without paging or sorting. */
export const LineItems: Story = {
  render: () => (
    <DataTable
      caption="Line items"
      columns={[
        { key: 'title', header: 'Item' },
        { key: 'amount', header: 'Amount', numeric: true, render: (row: Entry) => money.format(row.amount) },
      ]}
      rows={entries.slice(0, 3)}
      getRowId={(row) => row.id}
    />
  ),
};

/** The pagination labels and range text translated by the caller. */
export const TranslatedFooter: Story = {
  render: () => (
    <DataTable
      caption="Einträge"
      columns={columns}
      rows={entries.slice(0, 3)}
      getRowId={(row) => row.id}
      pagination={{
        page: 1,
        pageSize: 3,
        total: 1318,
        onPageChange: () => {},
        previousLabel: 'Vorherige Seite',
        nextLabel: 'Nächste Seite',
        rangeLabel: ({ start, end, total }) => `${start}–${end} von ${total}`,
      }}
    />
  ),
};

/** One row says it has no figures, in one cell across them, beside the current row. */
export const SpanningCell: Story = {
  render: () => (
    <DataTable
      caption="Entries"
      columns={columns}
      rows={entries.slice(0, 4)}
      getRowId={(row) => row.id}
      currentRowId="entry-1"
      spanCell={(row) => (row.id === 'entry-3' ? { from: 'note', to: 'amount', content: 'Not available for this source' } : undefined)}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cell = canvas.getByRole('gridcell', { name: 'Not available for this source' });
    await expect(cell).toHaveAttribute('colspan', '3');
  },
};

/** The reader's current record, marked by the selected-row tier, a start-edge bar and `aria-current`. */
export const CurrentRow: Story = {
  render: () => (
    <DataTable caption="Entries" columns={columns} rows={entries.slice(0, 4)} getRowId={(row) => row.id} currentRowId="entry-2" />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole('rowheader', { name: entries[1]!.title }).closest('[role="row"]');
    await expect(row).toHaveAttribute('aria-current', 'true');
    await expect(canvas.getAllByRole('row').filter((item) => item.hasAttribute('aria-current'))).toHaveLength(1);
  },
};

type Account = { id: string; name: string; handle: string; stage: string; posts: number; reach: number; views: number; likes: number; comments: number; shares: number; saves: number };

const stages = ['Active', 'Paused', 'New'];
const accounts: Account[] = Array.from({ length: 6 }, (_, index) => ({
  id: `account-${index + 1}`,
  name: `${titles[index % titles.length]} ${index + 1}`,
  handle: `@example${index + 1}`,
  stage: stages[index % stages.length]!,
  posts: 12 + index * 3,
  reach: 4200 - index * 310,
  views: 9100 - index * 640,
  likes: 820 - index * 57,
  comments: 96 - index * 7,
  shares: 41 - index * 3,
  saves: 63 - index * 5,
}));
const count = new Intl.NumberFormat('en-US');
const figure = (key: keyof Account, header: string): DataTableColumn<Account> => ({ key, header, numeric: true, sortable: true, render: (row) => count.format(row[key] as number) });
const accountColumns: DataTableColumn<Account>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'handle', header: 'Account' },
  { key: 'stage', header: 'Stage' },
  figure('posts', 'Posts'),
  figure('reach', 'Reach'),
  figure('views', 'Views'),
  figure('likes', 'Likes'),
  figure('comments', 'Comments'),
  figure('shares', 'Shares'),
  figure('saves', 'Saves'),
];

/** \`layout="auto"\`: a table on a wide screen, one card per row under 40rem; the sorted figure leads each card. */
export const StackedWhenNarrow: Story = {
  parameters: { wide: true },
  render: () => (
    <DataTable
      caption="Accounts"
      columns={accountColumns}
      rows={accounts}
      getRowId={(row) => row.id}
      rowHref={(row) => `#${row.id}`}
      currentRowId="account-2"
      sortDescriptor={{ column: 'views', direction: 'descending' }}
      onSortChange={() => {}}
      layout="auto"
    />
  ),
};

const wrapColumns: DataTableColumn<Account>[] = [
  { key: 'name', header: 'Account', wrap: true, render: (row) => `${row.name}, ${row.handle}, a longer account name that wraps` },
  { key: 'stage', header: 'Availability', cardOnly: true, render: (row) => (row.stage === 'Active' ? null : row.stage) },
  { ...figure('posts', 'Posts published this month'), wrap: true },
  { ...figure('reach', 'Accounts reached this month'), wrap: true },
  { ...figure('views', 'Profile and post views this month'), wrap: true },
];

/** A wrapping first column keeps a five-column table inside 8 of 12 columns; a card-only field; cards in column order. */
export const WrapAndCardOnly: Story = {
  render: () => (
    <div style={{ maxInlineSize: '50rem' }}>
      <DataTable caption="Accounts" columns={wrapColumns} rows={accounts.slice(0, 3)} getRowId={(row) => row.id} layout="auto" cardOrder="columns" />
    </div>
  ),
};
