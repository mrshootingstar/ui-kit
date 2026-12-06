import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider } from 'react-aria-components';
import { describe, expect, it, vi } from 'vitest';
import { DataTable, type DataTableColumn, type DataTableProps } from './DataTable';

type Item = { id: string; name: string; note: string; amount: string };

const rows: Item[] = [
  { id: 'a', name: 'First item', note: 'A long note that is cut to one line in its cell', amount: '1,200.00' },
  { id: 'b', name: 'Second item', note: 'Short', amount: '35.50' },
];

const columns: DataTableColumn<Item>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'note', header: 'Note', truncate: true },
  { key: 'amount', header: 'Amount', numeric: true, sortable: true },
];

function Example(props: Partial<DataTableProps<Item>>) {
  return <DataTable caption="Items" columns={columns} rows={rows} getRowId={(row) => row.id} {...props} />;
}

describe('DataTable', () => {
  it('names the table by its caption and merges the caller class', () => {
    const { container } = render(<Example className="extra" />);
    expect(screen.getByRole('grid', { name: 'Items' })).toHaveClass('kit-data-table__table');
    expect(container.firstElementChild).toHaveClass('kit-data-table', 'extra');
    expect(screen.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Name', 'Note', 'Amount']);
  });

  it('marks the first column as the row header and aligns numeric columns to the end', () => {
    render(<Example />);
    expect(screen.getByRole('rowheader', { name: 'First item' })).toBeInTheDocument();
    const amount = screen.getByRole('gridcell', { name: '1,200.00' });
    expect(amount).toHaveAttribute('data-numeric', 'true');
    expect(amount).toHaveAttribute('data-align', 'end');
    expect(screen.getByRole('columnheader', { name: 'Amount' })).toHaveAttribute('data-align', 'end');
  });

  it('renders custom cell content', () => {
    render(<Example columns={[...columns, { key: 'status', header: 'Status', render: (row) => <strong>{row.id.toUpperCase()}</strong> }]} />);
    expect(screen.getByText('B').tagName).toBe('STRONG');
  });

  it('reports a sort request and marks the sorted column', async () => {
    const onSortChange = vi.fn();
    render(<Example sortDescriptor={{ column: 'name', direction: 'ascending' }} onSortChange={onSortChange} />);
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'ascending');
    await userEvent.click(screen.getByRole('columnheader', { name: 'Amount' }));
    expect(onSortChange).toHaveBeenCalledWith({ column: 'amount', direction: 'ascending' });
  });

  it('opens a row link on press and with Enter', async () => {
    const navigate = vi.fn();
    const user = userEvent.setup();
    render(
      <RouterProvider navigate={navigate}>
        <Example rowHref={(row) => `/items/${row.id}`} />
      </RouterProvider>,
    );
    await user.click(screen.getByRole('rowheader', { name: 'Second item' }));
    expect(navigate).toHaveBeenLastCalledWith('/items/b', undefined);
    await user.keyboard('{ArrowUp}{Enter}');
    expect(navigate).toHaveBeenLastCalledWith('/items/a', undefined);
  });

  it('shows the full text of a truncated cell on keyboard focus, hidden from assistive technology', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const note = screen.getByRole('gridcell', { name: rows[0]!.note });
    expect(note.querySelector('.kit-data-table__reveal')).toBeNull();
    await user.tab();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(note).toHaveAttribute('data-focus-visible', 'true');
    const reveal = note.querySelector('.kit-data-table__reveal');
    expect(reveal).toHaveTextContent(rows[0]!.note);
    expect(reveal).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows the locale-formatted range and pages with previous and next', async () => {
    const onPageChange = vi.fn();
    render(<Example pagination={{ page: 1, pageSize: 50, total: 1318, onPageChange }} />);
    expect(screen.getByText('1–50 of 1,318')).toHaveClass('kit-data-table__range');
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('ends the range at the total on the last page and takes translated labels', () => {
    render(
      <Example
        pagination={{
          page: 27,
          pageSize: 50,
          total: 1318,
          onPageChange: () => {},
          previousLabel: 'Back',
          nextLabel: 'Forward',
          rangeLabel: ({ start, end, total }) => `${start}-${end} / ${total}`,
        }}
      />,
    );
    const footer = screen.getByText('1,301-1,318 / 1,318').closest('.kit-data-table__footer') as HTMLElement;
    expect(within(footer).getByRole('button', { name: 'Forward' })).toBeDisabled();
    expect(within(footer).getByRole('button', { name: 'Back' })).toBeEnabled();
  });

  it('shows an empty range for no rows', () => {
    render(<Example rows={[]} pagination={{ page: 1, pageSize: 50, total: 0, onPageChange: () => {} }} />);
    expect(screen.getByText('0–0 of 0')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('marks the current row with aria-current and a data hook, and no other row', () => {
    render(<Example currentRowId="b" />);
    const current = screen.getByRole('rowheader', { name: 'Second item' }).closest('[role="row"]')!;
    expect(current).toHaveAttribute('aria-current', 'true');
    expect(current).toHaveAttribute('data-current', 'true');
    const other = screen.getByRole('rowheader', { name: 'First item' }).closest('[role="row"]')!;
    expect(other).not.toHaveAttribute('aria-current');
    expect(other).not.toHaveAttribute('data-current');
  });

  it('merges a row\'s span of columns into one cell, keeping the other cells and the row header', () => {
    render(<Example spanCell={(row) => (row.id === 'b' ? { from: 'note', to: 'amount', content: 'Not available here' } : undefined)} />);
    const spanned = screen.getByRole('rowheader', { name: 'Second item' }).closest<HTMLElement>('[role="row"]')!;
    const cells = within(spanned).getAllByRole('gridcell');
    expect(cells.map((cell) => cell.textContent)).toEqual(['Not available here']);
    expect(cells[0]).toHaveAttribute('colspan', '2');
    expect(cells[0]).toHaveAttribute('data-span', 'true');
    const plain = screen.getByRole('rowheader', { name: 'First item' }).closest<HTMLElement>('[role="row"]')!;
    expect(within(plain).getAllByRole('gridcell')).toHaveLength(2);
  });

  it('ignores a span whose columns are unknown or out of order', () => {
    render(<Example spanCell={() => ({ from: 'amount', to: 'note', content: 'x' })} />);
    expect(screen.queryByText('x')).toBeNull();
  });

  describe('stacked layout', () => {
    type Account = { id: string; name: string; stage: string; posts: number; views: number; secret: string };
    const rows: Account[] = [
      { id: 'a', name: 'First', stage: 'Active', posts: 3, views: 90, secret: 'x' },
      { id: 'b', name: 'Second', stage: 'New', posts: 5, views: 40, secret: 'y' },
    ];
    const stackedColumns: DataTableColumn<Account>[] = [
      { key: 'name', header: 'Name' },
      { key: 'stage', header: 'Stage' },
      { key: 'posts', header: 'Posts', numeric: true },
      { key: 'views', header: 'Views', numeric: true },
      { key: 'secret', header: 'Secret', stackedRole: 'hidden' },
    ];

    it('lists one card per row: a title link, lines, then figures with the sorted one first and named', () => {
      render(
        <DataTable
          caption="Accounts"
          columns={stackedColumns}
          rows={rows}
          getRowId={(row) => row.id}
          rowHref={(row) => `/accounts/${row.id}`}
          currentRowId="b"
          sortDescriptor={{ column: 'views', direction: 'descending' }}
          layout="stacked"
        />,
      );
      expect(screen.queryByRole('grid')).toBeNull();
      const list = screen.getByRole('list', { name: 'Accounts' });
      const cards = within(list).getAllByRole('listitem');
      expect(cards).toHaveLength(2);
      expect(within(cards[0]!).getByRole('link', { name: 'First' })).toHaveAttribute('href', '/accounts/a');
      expect(within(cards[1]!).getByRole('link', { name: 'Second' })).toHaveAttribute('aria-current', 'true');
      const labels = Array.from(cards[0]!.querySelectorAll('dt'), (node) => node.textContent);
      expect(labels).toEqual(['Stage', 'Views, sorted descending', 'Posts']);
      expect(cards[0]!.querySelector('[data-sorted]')).toHaveTextContent('90');
      expect(cards[0]).not.toHaveTextContent('x');
    });

    it('shows a span as one line in place of its columns on a card', () => {
      render(
        <DataTable
          caption="Accounts"
          columns={stackedColumns}
          rows={rows}
          getRowId={(row) => row.id}
          spanCell={(row) => (row.id === 'a' ? { from: 'posts', to: 'views', content: 'Not available here' } : undefined)}
          layout="stacked"
        />,
      );
      const cards = screen.getAllByRole('listitem');
      expect(Array.from(cards[0]!.querySelectorAll('dt'), (node) => node.textContent)).toEqual(['Stage']);
      expect(cards[0]!.querySelector('.kit-data-table__card-span')).toHaveTextContent('Not available here');
      expect(Array.from(cards[1]!.querySelectorAll('dt'), (node) => node.textContent)).toEqual(['Stage', 'Posts', 'Views']);
    });

    it('keeps card-only columns off the table, shows them on cards, and can follow column order', () => {
      const columns: DataTableColumn<Account>[] = [
        { key: 'name', header: 'Name' },
        { key: 'posts', header: 'Posts', numeric: true },
        { key: 'stage', header: 'Stage', cardOnly: true },
        { key: 'views', header: 'Views', numeric: true, wrap: true },
      ];
      const { container } = render(<DataTable caption="Accounts" columns={columns} rows={rows} layout="auto" cardOrder="columns" />);
      expect(within(container.querySelector('.kit-data-table__scroller') as HTMLElement).getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Name', 'Posts', 'Views']);
      expect(container.querySelector('.kit-data-table__cell[data-wrap]')).toHaveTextContent('90');
      const card = container.querySelector('.kit-data-table__card')!;
      expect(Array.from(card.querySelectorAll('dt'), (node) => node.textContent)).toEqual(['Posts', 'Stage', 'Views']);
    });

    it('leaves an empty field off a card, label included, and wraps a wrapping column\'s header', () => {
      const columns: DataTableColumn<Account>[] = [
        { key: 'name', header: 'Name' },
        { key: 'stage', header: 'Availability', cardOnly: true, render: (row) => (row.id === 'a' ? null : row.stage) },
        { key: 'views', header: 'Views', numeric: true, wrap: true },
      ];
      const { container } = render(<DataTable caption="Accounts" columns={columns} rows={rows} layout="auto" />);
      const cards = container.querySelectorAll('.kit-data-table__card');
      expect(Array.from(cards[0]!.querySelectorAll('dt'), (node) => node.textContent)).toEqual(['Views']);
      expect(Array.from(cards[1]!.querySelectorAll('dt'), (node) => node.textContent)).toEqual(['Availability', 'Views']);
      expect(container.querySelector('.kit-data-table__column[data-wrap]')).toHaveTextContent('Views');
    });

    it('renders both layouts for auto, so a container query picks one', () => {
      const { container } = render(<DataTable caption="Accounts" columns={stackedColumns} rows={rows} layout="auto" />);
      expect(container.firstElementChild).toHaveAttribute('data-layout', 'auto');
      expect(container.querySelector('.kit-data-table__cards')).not.toBeNull();
      expect(container.querySelector('.kit-data-table__scroller')).not.toBeNull();
    });

    it('keeps the table alone by default', () => {
      const { container } = render(<DataTable caption="Accounts" columns={stackedColumns} rows={rows} />);
      expect(container.querySelector('.kit-data-table__cards')).toBeNull();
    });
  });

  it('shows three placeholder rows and cards in place of its rows while loading, busy, with its words a status', () => {
    const { container } = render(<Example layout="auto" loading="Loading items" />);
    expect(container.querySelector('.kit-data-table')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Loading items');
    expect(container.querySelectorAll('.kit-data-table__row[data-placeholder]')).toHaveLength(3);
    expect(container.querySelectorAll('.kit-data-table__card[data-placeholder]')).toHaveLength(3);
    expect(container.querySelectorAll('.kit-data-table__row:not([data-placeholder]), .kit-data-table__card:not([data-placeholder])')).toHaveLength(0);
  });
});
