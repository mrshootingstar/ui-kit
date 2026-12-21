import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from 'react-aria-components';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { EventEntry } from './Entry';
import { EventCalendar, type EventCalendarProps } from './EventCalendar';

const entry = (id: string, day: string, minutes: number, status: EventEntry['status'] = 'scheduled'): EventEntry => ({
  id,
  day,
  time: `${minutes / 60}:00`,
  minutes,
  title: `Post ${id}`,
  marks: [],
  status,
  statusLabel: status,
});

const base: EventCalendarProps = {
  view: 'week',
  weekLayout: 'columns',
  anchor: '2026-12-09',
  today: '2026-12-09',
  entries: [entry('a', '2026-12-09', 600, 'attention'), entry('b', '2026-12-09', 540), ...Array.from({ length: 7 }, (_, index) => entry(`t${index}`, '2026-12-10', 60 * (index + 1)))],
  viewAll: (total) => `View all ${total}`,
  more: (hidden) => `+${hidden} more`,
  summarize: (_day, list) => `${list.length} posts`,
  emptyDayLabel: 'Nothing planned',
  todayLabel: 'Today',
  label: 'Week',
};

const inBritish = (ui: ReactElement) => <I18nProvider locale="en-GB">{ui}</I18nProvider>;

describe('EventCalendar', () => {
  it('names each day from its date, today and summary, lists entries in time order, and caps a full day', () => {
    render(inBritish(<EventCalendar {...base} />));
    const grid = screen.getByRole('grid', { name: 'Week' });
    const today = screen.getByRole('button', { name: 'Wednesday 9 December, Today, 2 posts' });
    expect(today).toHaveAttribute('aria-current', 'date');
    const cells = within(grid).getAllByRole('gridcell');
    expect(within(cells[2]!).getAllByText(/^Post /).map((node) => node.textContent)).toEqual(['Post b', 'Post a']);
    expect(cells[2]).toHaveAttribute('data-attention');
    expect(within(cells[3]!).getAllByText(/^Post /)).toHaveLength(5);
    expect(within(cells[3]!).getByRole('button', { name: 'View all 7' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sunday 13 December, Nothing planned' })).toBeInTheDocument();
  });

  it('opens a column day from its head, selects a strip day, and opens entries', async () => {
    const onOpenDay = vi.fn();
    const onSelect = vi.fn();
    const onOpenEntry = vi.fn();
    const { rerender } = render(inBritish(<EventCalendar {...base} onOpenDay={onOpenDay} onSelect={onSelect} onOpenEntry={onOpenEntry} />));
    await userEvent.click(screen.getByRole('button', { name: /Thursday 10 December/ }));
    expect(onOpenDay).toHaveBeenLastCalledWith('2026-12-10');
    await userEvent.click(screen.getByRole('button', { name: /Post b/ }));
    expect(onOpenEntry).toHaveBeenLastCalledWith('b');
    rerender(inBritish(<EventCalendar {...base} weekLayout="strip" selected="2026-12-10" onOpenDay={onOpenDay} onSelect={onSelect} />));
    expect(screen.queryByText('Post b')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /Friday 11 December/ }));
    expect(onSelect).toHaveBeenLastCalledWith('2026-12-11');
    expect(screen.getAllByRole('gridcell')[3]).toHaveAttribute('aria-selected', 'true');
  });

  it('keeps one tab stop, moves it with the arrow keys, and asks for a new anchor past the edge', async () => {
    const onAnchorChange = vi.fn();
    render(inBritish(<EventCalendar {...base} onAnchorChange={onAnchorChange} />));
    await userEvent.tab();
    expect(screen.getByRole('button', { name: /Wednesday 9 December/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: /Thursday 10 December/ })).toHaveFocus();
    await userEvent.keyboard('{End}{ArrowRight}');
    expect(onAnchorChange).toHaveBeenLastCalledWith('2026-12-14');
  });

  it('moves by day with Up and Down in the week only when asked', async () => {
    const onAnchorChange = vi.fn();
    const { rerender } = render(inBritish(<EventCalendar {...base} onAnchorChange={onAnchorChange} />));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /Wednesday 9 December/ })).toHaveFocus();
    rerender(inBritish(<EventCalendar {...base} weekKeyAxis="both" onAnchorChange={onAnchorChange} />));
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: /Thursday 10 December/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(screen.getByRole('button', { name: /Tuesday 8 December/ })).toHaveFocus();
    await userEvent.keyboard('{Home}{ArrowUp}');
    expect(onAnchorChange).toHaveBeenLastCalledWith('2026-12-06');
  });

  it('shows the error in place of the grid, and skeletons while loading', () => {
    const { rerender } = render(inBritish(<EventCalendar {...base} error={<p>Could not load</p>} />));
    expect(screen.queryByRole('grid')).toBeNull();
    expect(screen.getByText('Could not load')).toBeInTheDocument();
    rerender(inBritish(<EventCalendar {...base} isLoading />));
    expect(screen.getByRole('grid')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByText('Post a')).toBeNull();
  });
});

describe('EventCalendar linked entries', () => {
  const linked: EventCalendarProps = { ...base, entries: [{ ...entry('x', '2026-12-09', 540), href: '/posts/x' }] };

  it('routes a plain click through onOpenEntry and stops the browser navigating; modified clicks stay native', () => {
    const onOpenEntry = vi.fn();
    render(inBritish(<EventCalendar {...linked} onOpenEntry={onOpenEntry} />));
    const link = screen.getByRole('link', { name: /Post x/ });
    const plain = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    link.dispatchEvent(plain);
    expect(onOpenEntry).toHaveBeenCalledWith('x');
    expect(plain.defaultPrevented).toBe(true);
    for (const init of [{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) {
      const modified = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...init });
      link.dispatchEvent(modified);
      expect(modified.defaultPrevented).toBe(false);
    }
    expect(onOpenEntry).toHaveBeenCalledTimes(1);
  });

  it('leaves a link without onOpenEntry to the browser', () => {
    render(inBritish(<EventCalendar {...linked} />));
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    screen.getByRole('link', { name: /Post x/ }).dispatchEvent(click);
    expect(click.defaultPrevented).toBe(false);
  });
});

describe('EventCalendar meter', () => {
  const steps = (cell: HTMLElement) =>
    [...cell.querySelectorAll('.kit-event-calendar__meter-step')].map((step) => (step.hasAttribute('data-filled') ? 'F' : step.hasAttribute('data-partial') ? 'p' : '.')).join('');

  it('fills one square per entry by default, and none on an empty day', () => {
    render(inBritish(<EventCalendar {...base} />));
    expect(screen.getAllByRole('gridcell').map(steps)).toEqual(['', '', 'FF........', 'FFFFFFF...', '', '', '']);
  });

  it('draws partial squares after the filled ones from meterCount, up to max, also on a day without entries', () => {
    const counts: Record<string, { filled: number; partial?: number }> = {
      '2026-12-07': { filled: 0, partial: 1 },
      '2026-12-09': { filled: 4, partial: 1 },
      '2026-12-10': { filled: 4, partial: 3 },
      '2026-12-11': { filled: 7 },
    };
    render(inBritish(<EventCalendar {...base} meter={{ max: 5 }} meterCount={(day) => counts[day] ?? { filled: 0 }} />));
    expect(screen.getAllByRole('gridcell').map(steps)).toEqual(['p....', '', 'FFFFp', 'FFFFp', 'FFFFF', '', '']);
  });
});

describe('EventCalendar empty days', () => {
  it('takes the empty word per day from a function, and shows nothing for an empty string', () => {
    const { container } = render(inBritish(<EventCalendar {...base} entries={[]} emptyDayLabelFor={(day) => (day < '2026-12-10' ? 'Nothing planned' : '')} />));
    const summaries = [...container.querySelectorAll('.kit-event-calendar__summary')].map((node) => node.textContent);
    expect(summaries).toEqual(['Nothing planned', 'Nothing planned', 'Nothing planned']);
  });

  it('gives month weekday heads a short and a single-letter form, named by the full weekday', () => {
    render(inBritish(<EventCalendar {...base} view="month" label="December" />));
    const monday = screen.getAllByRole('columnheader')[0]!;
    expect(monday).toHaveAccessibleName('Monday');
    expect(monday.querySelector('.kit-event-calendar__weekday-short')).toHaveTextContent('Mon');
    expect(monday.querySelector('.kit-event-calendar__weekday-narrow')).toHaveTextContent('M');
  });
});
