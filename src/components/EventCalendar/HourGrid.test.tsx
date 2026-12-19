import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from 'react-aria-components';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { EventEntry } from './Entry';
import { EventCalendar, type EventCalendarProps } from './EventCalendar';

const entry = (id: string, start: string | undefined, status: EventEntry['status'] = 'scheduled', day = start?.slice(0, 10) ?? '2026-12-08'): EventEntry => ({
  id,
  day,
  time: start?.slice(11, 16) ?? '',
  minutes: start ? Number(start.slice(11, 13)) * 60 + Number(start.slice(14, 16)) : 0,
  title: `Post ${id}`,
  marks: [],
  status,
  statusLabel: status,
  start,
});

const base: EventCalendarProps = {
  view: 'week',
  weekLayout: 'columns',
  grid: 'hours',
  startHour: 8,
  endHour: 12,
  anchor: '2026-12-09',
  today: '2026-12-09',
  entries: [entry('a', '2026-12-08T09:00'), entry('b', '2026-12-08T09:10'), entry('c', '2026-12-09T10:00'), entry('d', undefined, 'scheduled', '2026-12-10'), entry('p', '2026-12-11T08:30', 'done')],
  viewAll: (total) => `View all ${total}`,
  more: (hidden) => `+${hidden} more`,
  summarize: (_day, list) => `${list.length} posts`,
  emptyDayLabel: 'Nothing planned',
  todayLabel: 'Today',
  label: 'Week',
  allDayLabel: 'All day',
  emptySlotLabel: 'empty',
  nowMinutes: 615,
  nowLabel: () => 'Now 10:15',
};

const inBritish = (ui: ReactElement) => <I18nProvider locale="en-GB">{ui}</I18nProvider>;
const cellOf = (name: string) => screen.getByRole('button', { name }).closest('[role="gridcell"]') as HTMLElement;

describe('EventCalendar hour grid', () => {
  it('draws a head per day, an all-day row, a row per slot, same-time entries in one slot and the now line on today', () => {
    const { container } = render(inBritish(<EventCalendar {...base} onSlot={() => {}} />));
    const grid = screen.getByRole('grid', { name: 'Week' });
    expect(grid).toHaveAttribute('data-layout', 'hours');
    expect(within(grid).getAllByRole('columnheader')).toHaveLength(7);
    expect(within(grid).getAllByRole('rowheader').map((node) => node.textContent)).toEqual(['All day', '8:00', '8:30', '9:00', '9:30', '10:00', '10:30', '11:00', '11:30']);
    expect(within(cellOf('Tuesday 09:00')).getAllByText(/^Post /).map((node) => node.textContent)).toEqual(['Post a', 'Post b']);
    expect(screen.getByRole('button', { name: 'Tuesday 09:30, empty' })).toBeInTheDocument();
    expect(within(grid.querySelector('.kit-event-calendar__all-day[data-today]')!.parentElement!).getByText('Post d')).toBeInTheDocument();
    const now = container.querySelectorAll('.kit-event-calendar__now');
    expect(now).toHaveLength(1);
    expect(now[0]!.closest('[role="gridcell"]')).toBe(cellOf('Wednesday 10:00'));
    expect(now[0]).toHaveStyle({ insetBlockStart: '50%' });
    expect(now[0]).toHaveTextContent('Now 10:15');
  });

  it('calls onSlot with the slot date-time on a click, Enter and Space', async () => {
    const onSlot = vi.fn();
    render(inBritish(<EventCalendar {...base} onSlot={onSlot} />));
    await userEvent.click(screen.getByRole('button', { name: 'Thursday 11:30, empty' }));
    expect(onSlot).toHaveBeenLastCalledWith('2026-12-10T11:30:00');
    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: 'Thursday 11:00, empty' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onSlot).toHaveBeenLastCalledWith('2026-12-10T11:00:00');
    await userEvent.keyboard('{ArrowLeft} ');
    expect(onSlot).toHaveBeenLastCalledWith('2026-12-09T11:00:00');
    expect(onSlot).toHaveBeenCalledTimes(3);
  });

  it('keeps one tab stop on the heads and slots, from today, and asks for a new anchor past the week', async () => {
    const onAnchorChange = vi.fn();
    render(inBritish(<EventCalendar {...base} onSlot={() => {}} onAnchorChange={onAnchorChange} />));
    await userEvent.tab();
    expect(screen.getByRole('button', { name: /^Wednesday 9 December, Today/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(screen.getByRole('button', { name: 'Wednesday 08:30, empty' })).toHaveFocus();
    await userEvent.keyboard('{End}{ArrowRight}');
    expect(onAnchorChange).toHaveBeenLastCalledWith('2026-12-14');
  });

  it('moves an entry by keyboard: Move, the arrow keys choose a slot, Enter drops; Escape cancels and returns to Move', async () => {
    const onMoveEntry = vi.fn();
    render(inBritish(<EventCalendar {...base} onMoveEntry={onMoveEntry} moveLabel={(item) => `Move ${item.title}`} moveHint="Arrow keys choose a time" />));
    const move = screen.getByRole('button', { name: 'Move Post c' });
    await userEvent.click(move);
    expect(screen.getByRole('button', { name: 'Wednesday 10:00' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Wednesday 10:00' })).toHaveAccessibleDescription('Arrow keys choose a time');
    expect(cellOf('Wednesday 10:00')).toHaveAttribute('data-drop-target');
    await userEvent.keyboard('{ArrowDown}{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Thursday 10:30, empty' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(onMoveEntry).not.toHaveBeenCalled();
    expect(move).toHaveFocus();
    expect(cellOf('Thursday 10:30, empty')).not.toHaveAttribute('data-drop-target');

    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Wednesday 10:00' })).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(screen.getByRole('button', { name: 'Wednesday 08:00, empty' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onMoveEntry).toHaveBeenCalledTimes(1);
    expect(onMoveEntry).toHaveBeenLastCalledWith('c', '2026-12-09T08:00:00');
  });

  it('dropping in place reports nothing, and canMove keeps an entry where it is', async () => {
    const onMoveEntry = vi.fn();
    render(inBritish(<EventCalendar {...base} onMoveEntry={onMoveEntry} canMove={(item) => item.status !== 'done'} moveLabel={(item) => `Move ${item.title}`} />));
    expect(screen.queryByRole('button', { name: 'Move Post p' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Move Post d' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Move Post a' }));
    await userEvent.keyboard('{Enter}');
    expect(onMoveEntry).not.toHaveBeenCalled();
  });

  it('shows one day for hourSpan="day", and falls back to the strip where the week does', () => {
    const { rerender } = render(inBritish(<EventCalendar {...base} hourSpan="day" anchor="2026-12-08" />));
    expect(screen.getAllByRole('columnheader')).toHaveLength(1);
    expect(screen.getByText('Post a')).toBeInTheDocument();
    rerender(inBritish(<EventCalendar {...base} weekLayout="strip" />));
    expect(screen.getByRole('grid')).toHaveAttribute('data-layout', 'strip');
    expect(screen.queryByRole('columnheader')).toBeNull();
    rerender(inBritish(<EventCalendar {...base} weekLayout="strip" hourSpan="day" />));
    expect(screen.getByRole('grid')).toHaveAttribute('data-layout', 'hours');
  });
});
