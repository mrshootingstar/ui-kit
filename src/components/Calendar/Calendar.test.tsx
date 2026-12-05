import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Calendar, RangeCalendar } from './Calendar';
import { MonthGrid } from './MonthGrid';
import { bandAt, stepMinute } from './iso';

const cell = (name: RegExp) => screen.getByRole('button', { name });
const heading = () => document.querySelector('.kit-calendar__heading');

describe('Calendar', () => {
  it('shows the month of the first chosen day, marks chosen days and today, and merges the class', () => {
    render(<Calendar aria-label="Days" value={['2026-10-24']} today="2026-10-13" className="extra" />);
    expect(screen.getByRole('application', { name: /Days/ })).toHaveClass('kit-calendar', 'extra');
    expect(heading()).toHaveTextContent('October 2026');
    expect(cell(/Saturday, October 24, 2026/)).toHaveAttribute('data-selected', 'true');
    expect(cell(/Tuesday, October 13, 2026/).querySelector('.kit-calendar__date')).toHaveAttribute('data-today', 'true');
    expect(cell(/Monday, October 12, 2026/).querySelector('.kit-calendar__date')).not.toHaveAttribute('data-today');
  });

  it('reports each tapped day and leaves the decision to the caller', async () => {
    const onPick = vi.fn();
    render(<Calendar aria-label="Days" value={['2026-10-24']} onPick={onPick} />);
    await userEvent.click(cell(/October 26, 2026/));
    expect(onPick).toHaveBeenLastCalledWith('2026-10-26');
    await userEvent.click(cell(/October 24, 2026/));
    expect(onPick).toHaveBeenLastCalledWith('2026-10-24');
    expect(cell(/October 24, 2026/)).toHaveAttribute('data-selected', 'true');
  });

  it('toggles days with the keyboard when the caller does', async () => {
    function Toggle() {
      const [days, setDays] = useState<string[]>([]);
      return <Calendar aria-label="Days" value={days} today="2026-10-13" onPick={(day) => setDays((now) => (now.includes(day) ? now.filter((d) => d !== day) : [...now, day]))} />;
    }
    const user = userEvent.setup();
    render(<Toggle />);
    act(() => cell(/October 13, 2026/).focus());
    await user.keyboard('{ArrowRight}{Enter}{ArrowDown}{Enter}');
    expect(cell(/October 14, 2026/)).toHaveAttribute('data-selected', 'true');
    expect(cell(/October 21, 2026/)).toHaveAttribute('data-selected', 'true');
    await user.keyboard('{Enter}');
    expect(cell(/October 21, 2026/)).not.toHaveAttribute('data-selected');
  });

  it('draws bands with their strength and edges', () => {
    render(<Calendar aria-label="Days" today="2026-10-13" bands={[{ from: '2026-10-26', to: '2026-10-28' }, { from: '2026-10-29', to: '2026-10-30', strong: true }]} />);
    expect(cell(/October 26, 2026/)).toHaveAttribute('data-band', 'weak');
    expect(cell(/October 26, 2026/)).toHaveAttribute('data-band-start', 'true');
    expect(cell(/October 28, 2026/)).toHaveAttribute('data-band-end', 'true');
    expect(cell(/October 30, 2026/)).toHaveAttribute('data-band', 'strong');
    expect(cell(/October 25, 2026/)).not.toHaveAttribute('data-band');
  });

  it('keeps unavailable days focusable, refuses them and speaks the reason in the note line', async () => {
    const onPick = vi.fn();
    const user = userEvent.setup();
    render(<Calendar aria-label="Days" today="2026-10-13" onPick={onPick} unavailableReason={(day) => (day === '2026-10-14' ? 'Fully booked' : null)} describeDay={(day) => (day === '2026-10-13' ? 'Opening day' : null)} />);
    const closed = cell(/October 14, 2026/);
    expect(closed).toHaveAttribute('data-unavailable', 'true');
    await user.click(closed);
    expect(onPick).not.toHaveBeenCalled();
    act(() => cell(/October 13, 2026/).focus());
    const note = document.querySelector('.kit-calendar__note')!;
    expect(note).toHaveAttribute('aria-live', 'polite');
    expect(note).toHaveTextContent('Opening day');
    await user.keyboard('{ArrowRight}');
    expect(note).toHaveTextContent('Fully booked');
  });

  it('disables days outside min and max and pages by month with named buttons', async () => {
    render(<Calendar aria-label="Days" today="2026-10-13" minValue="2026-10-10" maxValue="2026-11-20" previousLabel="Earlier" nextLabel="Later" />);
    expect(cell(/October 9, 2026/)).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: 'Earlier' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Later' }));
    expect(heading()).toHaveTextContent('November 2026');
    expect(screen.getByRole('button', { name: 'Later' })).toBeDisabled();
  });

  it('marks neighbouring-month days past min or max as out of range', () => {
    render(<Calendar aria-label="Days" today="2026-11-13" maxValue="2026-12-02" previousLabel="Earlier" nextLabel="Later" />);
    const trailing = [...document.querySelectorAll('.kit-calendar__cell[data-outside-month]')].filter((div) => Number(div.textContent) < 15);
    const outOfRange = trailing.filter((div) => div.hasAttribute('data-out-of-range')).map((div) => div.textContent);
    expect(trailing.map((div) => div.textContent)).toEqual(['1', '2', '3', '4', '5']);
    expect(outOfRange).toEqual(['3', '4', '5']);
    expect(cell(/November 30, 2026/)).not.toHaveAttribute('data-out-of-range');
  });
});

describe('RangeCalendar', () => {
  it('picks a start and an end day and reports the inclusive range', async () => {
    const onChange = vi.fn();
    render(<RangeCalendar aria-label="Stay" today="2026-10-13" onChange={onChange} />);
    const [start, middle, end] = [cell(/October 20, 2026/), cell(/October 21, 2026/), cell(/October 23, 2026/)];
    await userEvent.click(start);
    await userEvent.click(end);
    expect(onChange).toHaveBeenCalledWith({ start: '2026-10-20', end: '2026-10-23' });
    expect(middle).toHaveAttribute('data-selected', 'true');
    expect(start).toHaveAttribute('data-selection-start', 'true');
    expect(end).toHaveAttribute('data-selection-end', 'true');
  });

  it('marks the start day as waiting for its end until the end is picked', async () => {
    render(<RangeCalendar aria-label="Stay" today="2026-10-13" />);
    const [start, end] = [cell(/October 20, 2026/), cell(/October 23, 2026/)];
    await userEvent.click(start);
    expect(start).toHaveAttribute('data-anchor', 'true');
    expect(end).not.toHaveAttribute('data-anchor');
    await userEvent.click(end);
    expect(start).not.toHaveAttribute('data-anchor');
    expect(start).toHaveAttribute('data-selection-start', 'true');
  });

  it('opens on defaultFocusedDay without a value, and on its value with one', () => {
    const { unmount } = render(<RangeCalendar aria-label="Stay" today="2026-10-13" defaultFocusedDay="2026-12-05" />);
    expect(heading()).toHaveTextContent('December 2026');
    unmount();
    render(<RangeCalendar aria-label="Stay" defaultFocusedDay="2026-12-05" defaultValue={{ start: '2027-02-03', end: '2027-02-05' }} />);
    expect(heading()).toHaveTextContent('February 2027');
  });

  it('opens on the month of its value', () => {
    render(<RangeCalendar aria-label="Stay" defaultValue={{ start: '2027-02-03', end: '2027-02-05' }} />);
    expect(heading()).toHaveTextContent('February 2027');
  });
});

describe('MonthGrid', () => {
  const renderDay = (day: string) => (day === '2026-11-25' ? <span>2 items</span> : null);

  it('drops its heading and paging with header="none" and keeps its name and Page Down paging', async () => {
    const onMonthChange = vi.fn();
    const { container } = render(<MonthGrid aria-label="Schedule" defaultMonth="2026-11" header="none" onMonthChange={onMonthChange} />);
    expect(screen.getByRole('application', { name: /Schedule/ })).toHaveAttribute('data-header', 'none');
    expect(container.querySelector('.kit-calendar__header')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Next month' })).toBeNull();
    expect(screen.getByRole('grid')).toBeInTheDocument();
    await userEvent.click(cell(/November 12, 2026/));
    await userEvent.keyboard('{PageDown}');
    expect(onMonthChange).toHaveBeenCalledWith('2026-12');
  });

  it('renders caller content in cells, selects a day and marks today', async () => {
    const onSelect = vi.fn();
    render(<MonthGrid aria-label="Schedule" month="2026-11" today="2026-11-20" renderDay={renderDay} onSelect={onSelect} className="extra" />);
    expect(screen.getByRole('application', { name: /Schedule/ })).toHaveClass('kit-month-grid', 'extra');
    const day = cell(/November 25, 2026/);
    expect(within(day).getByText('2 items')).toBeInTheDocument();
    await userEvent.click(day);
    expect(onSelect).toHaveBeenCalledWith('2026-11-25');
    expect(cell(/November 20, 2026/).querySelector('[data-today]')).not.toBeNull();
  });

  it('reports month paging and follows the controlled month', async () => {
    function Paged() {
      const [month, setMonth] = useState('2026-11');
      return <MonthGrid aria-label="Schedule" month={month} onMonthChange={setMonth} today="2026-11-20" />;
    }
    render(<Paged />);
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(heading()).toHaveTextContent('December 2026');
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(heading()).toHaveTextContent('October 2026');
  });

  it('marks the selected day and days outside the month', () => {
    render(<MonthGrid aria-label="Schedule" defaultMonth="2026-11" selected="2026-11-25" today="2026-11-20" />);
    expect(cell(/November 25, 2026/)).toHaveAttribute('data-selected', 'true');
    const outside = screen.getAllByRole('gridcell').map((td) => td.firstElementChild!).filter((div) => div.hasAttribute('data-outside-month'));
    expect(outside.length).toBeGreaterThan(0);
  });

  it('speaks the focused day summary and hides the hover preview on Escape', async () => {
    const user = userEvent.setup();
    render(<MonthGrid aria-label="Schedule" month="2026-11" today="2026-11-25" describeDay={(day) => (day === '2026-11-25' ? '2 items' : null)} preview={(day) => (day === '2026-11-25' ? 'Preview' : null)} />);
    act(() => cell(/November 25, 2026/).focus());
    expect(document.querySelector('.kit-calendar__note')).toHaveTextContent('2 items');
    const preview = cell(/November 25, 2026/).querySelector('.kit-month-grid__preview');
    expect(preview).toHaveAttribute('aria-hidden', 'true');
    await user.keyboard('{Escape}');
    expect(document.querySelector('.kit-month-grid')).toHaveAttribute('data-preview-hidden', 'true');
    fireEvent.pointerEnter(cell(/November 24, 2026/), { pointerType: 'mouse' });
  });
});

describe('calendar helpers', () => {
  it('steps minutes on a grid and wraps within the hour', () => {
    expect(stepMinute(7, 15, 1)).toBe(15);
    expect(stepMinute(7, 15, -1)).toBe(0);
    expect(stepMinute(45, 15, 1)).toBe(0);
    expect(stepMinute(0, 15, -1)).toBe(45);
    expect(stepMinute(55, 5, 1)).toBe(0);
  });

  it('finds a band by inclusive days', () => {
    expect(bandAt('2026-10-02', [{ from: '2026-10-01', to: '2026-10-03', strong: true }])).toEqual({ strength: 'strong', start: false, end: false });
    expect(bandAt('2026-10-04', [{ from: '2026-10-01', to: '2026-10-03' }])).toBeUndefined();
  });
});
