import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DateField, TimeField } from './DateField';
import { DatePicker, DateRangePicker } from './DatePicker';
import { Calendar } from './Calendar';
import { LocaleProvider } from './LocaleScope';

const segments = (name: string) => within(screen.getByRole('group', { name })).getAllByRole('spinbutton');

describe('DateField', () => {
  it('shows an ISO day in segments, labelled above, and merges the class', () => {
    render(<DateField label="Start date" defaultValue="2026-11-25" className="extra" />);
    const group = screen.getByRole('group', { name: 'Start date' });
    expect(group.closest('.kit-field')).toHaveClass('kit-date-field', 'extra');
    expect(segments('Start date').map((segment) => segment.textContent)).toEqual(['11', '25', '2026']);
  });

  it('edits with the keyboard and reports an ISO day', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<DateField label="Start date" defaultValue="2026-11-25" onChange={onChange} />);
    await user.click(segments('Start date')[1]!);
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith('2026-11-26');
  });

  it('focuses the first segment from a press on the container', async () => {
    render(<DateField label="Start date" />);
    await userEvent.click(screen.getByText('Start date'));
    expect(segments('Start date')[0]).toHaveFocus();
  });

  it('shows an error, marks the field invalid and supports disabled', () => {
    const { rerender } = render(<DateField label="Start date" error="Enter a day." />);
    expect(screen.getByRole('group', { name: 'Start date' }).closest('.kit-field')).toHaveAttribute('data-invalid', 'true');
    expect(screen.getByText('Enter a day.')).toBeInTheDocument();
    rerender(<DateField label="Start date" isDisabled />);
    expect(screen.getByRole('group', { name: 'Start date' }).closest('.kit-field')).toHaveAttribute('data-disabled', 'true');
  });

  it('marks a day entered past max invalid once committed', async () => {
    const user = userEvent.setup();
    render(<DateField label="Start date" defaultValue="2027-12-31" maxValue="2027-12-31" />);
    await user.click(segments('Start date')[2]!);
    await user.keyboard('{ArrowUp}');
    await user.tab();
    expect(screen.getByRole('group', { name: 'Start date' }).closest('.kit-field')).toHaveAttribute('data-invalid', 'true');
  });
});

describe('TimeField', () => {
  it('shows a 24-hour ISO time and reports changes as HH:mm', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<TimeField label="Start time" defaultValue="19:00" hourCycle={24} onChange={onChange} />);
    expect(segments('Start time').map((segment) => segment.textContent)).toEqual(['19', '00']);
    await user.click(segments('Start time')[0]!);
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith('20:00');
  });

  it('shows a 12-hour time with a day period', () => {
    render(<TimeField label="Start time" defaultValue="19:00" hourCycle={12} />);
    expect(segments('Start time')).toHaveLength(3);
  });

  it('steps minutes by minuteStep with the arrow keys', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<TimeField label="Start time" defaultValue="19:07" hourCycle={24} minuteStep={15} onChange={onChange} />);
    const minute = segments('Start time')[1]!;
    act(() => minute.focus());
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith('19:15');
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith('19:45');
    expect(segments('Start time')[1]).toHaveTextContent('45');
  });
});

describe('DatePicker', () => {
  it('opens a calendar popover from its button and picks a day', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<DatePicker label="Start date" defaultValue="2026-11-25" onChange={onChange} today="2026-11-20" />);
    await user.click(screen.getByRole('button', { name: /Show calendar/ }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog.querySelector('.kit-calendar__heading')).toHaveTextContent('November 2026');
    await user.click(within(dialog).getByRole('button', { name: /November 27, 2026/ }));
    expect(onChange).toHaveBeenCalledWith('2026-11-27');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('refuses unavailable days in the popover and names the reason', async () => {
    const onChange = vi.fn();
    render(<DatePicker label="Start date" defaultValue="2026-11-25" defaultOpen onChange={onChange} unavailableReason={(day) => (day === '2026-11-26' ? 'Closed' : null)} />);
    const dialog = await screen.findByRole('dialog');
    const closed = within(dialog).getByRole('button', { name: /November 26, 2026/ });
    expect(closed).toHaveAttribute('data-unavailable', 'true');
    await userEvent.click(closed);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('portals the popover into the nearest theme boundary', async () => {
    render(
      <div data-theme="plain">
        <DatePicker label="Start date" defaultOpen />
      </div>,
    );
    const dialog = await screen.findByRole('dialog');
    expect(dialog.closest('[data-theme="plain"]')).not.toBeNull();
  });
});

describe('DateRangePicker', () => {
  it('shows start and end segments and picks a range in the popover', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<DateRangePicker label="Stay" defaultValue={{ start: '2026-11-02', end: '2026-11-04' }} onChange={onChange} minValue="2026-11-01" />);
    expect(screen.getAllByRole('spinbutton')).toHaveLength(6);
    await user.click(screen.getByRole('button', { name: /Show calendar/ }));
    const dialog = await screen.findByRole('dialog');
    const [start, end] = [within(dialog).getByRole('button', { name: /November 10, 2026/ }), within(dialog).getByRole('button', { name: /November 12, 2026/ })];
    await user.click(start);
    await user.click(end);
    expect(onChange).toHaveBeenCalledWith({ start: '2026-11-10', end: '2026-11-12' });
  });

  it('reports each end while editing, so a half-cleared range differs from a cleared one', async () => {
    const onChange = vi.fn();
    const onPartialChange = vi.fn();
    const user = userEvent.setup();
    render(<DateRangePicker label="Stay" defaultValue={{ start: '2026-11-02', end: '2026-11-04' }} onChange={onChange} onPartialChange={onPartialChange} />);
    expect(onPartialChange).not.toHaveBeenCalled();
    const segments = screen.getAllByRole('spinbutton');
    /** Empties each segment, one Backspace at a time, so focus never moves on into the other end. */
    const clear = async (indexes: number[]) => {
      for (const index of indexes) {
        const segment = segments[index]!;
        for (let presses = 0; segment.hasAttribute('aria-valuenow') && presses < 6; presses += 1) {
          await user.click(segment);
          await user.keyboard('{Backspace}');
        }
      }
    };
    await clear([3, 4, 5]);
    expect(onPartialChange).toHaveBeenLastCalledWith({ start: '2026-11-02', end: null });
    expect(onChange).not.toHaveBeenCalledWith({ start: '2026-11-02', end: null });
    await clear([0, 1, 2]);
    expect(onPartialChange).toHaveBeenLastCalledWith({ start: null, end: null });
  });

  it('opens the calendar on defaultFocusedDay while there is no value', async () => {
    render(<DateRangePicker label="Stay" today="2026-11-20" defaultFocusedDay="2027-01-15" defaultOpen />);
    const dialog = await screen.findByRole('dialog');
    expect(dialog.querySelector('.kit-calendar__heading')).toHaveTextContent('January 2027');
  });
});

describe('DatePicker starting month', () => {
  it('opens the calendar on defaultFocusedDay while there is no value', async () => {
    render(<DatePicker label="Start date" today="2026-11-20" defaultFocusedDay="2027-03-01" defaultOpen />);
    const dialog = await screen.findByRole('dialog');
    expect(dialog.querySelector('.kit-calendar__heading')).toHaveTextContent('March 2027');
  });
});

describe('locale (#196)', () => {
  it('orders a day and its time by the locale given, and re-renders when it changes', () => {
    const { rerender } = render(
      <>
        <DateField label="Day" defaultValue="2026-11-25" locale="en-US" />
        <TimeField label="Time" defaultValue="19:00" locale="en-US" />
      </>,
    );
    expect(segments('Day').map((segment) => segment.textContent)).toEqual(['11', '25', '2026']);
    expect(segments('Time').map((segment) => segment.dataset.type)).toEqual(['hour', 'minute', 'dayPeriod']);
    rerender(
      <>
        <DateField label="Day" defaultValue="2026-11-25" locale="fr-FR" />
        <TimeField label="Time" defaultValue="19:00" locale="fr-FR" />
      </>,
    );
    expect(segments('Day').map((segment) => segment.textContent)).toEqual(['25', '11', '2026']);
    expect(segments('Time').map((segment) => segment.dataset.type)).toEqual(['hour', 'minute']);
  });

  it('names the months and weekdays of a date picker in its locale', async () => {
    render(<DatePicker label="Day" defaultValue="2026-12-06" defaultOpen locale="de-DE" />);
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('heading').textContent).toMatch(/Dezember 2026/);
    // German weeks start on Monday.
    expect([...dialog.querySelectorAll('.kit-calendar__weekday-short')].map((day) => day.textContent)).toEqual(['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']);
  });

  it('sets the locale of a calendar and the fields inside a LocaleProvider; a field\'s own locale wins', () => {
    const { rerender } = render(
      <LocaleProvider locale="de-DE">
        <Calendar aria-label="Kalender" today="2026-12-06" />
        <DateField label="Day" defaultValue="2026-11-25" />
        <DateField label="Other" defaultValue="2026-11-25" locale="en-US" />
      </LocaleProvider>,
    );
    const calendar = screen.getByRole('application', { name: /Kalender/ });
    expect(within(calendar).getByRole('heading').textContent).toMatch(/Dezember 2026/);
    expect(segments('Day').map((segment) => segment.textContent)).toEqual(['25', '11', '2026']);
    expect(segments('Other').map((segment) => segment.textContent)).toEqual(['11', '25', '2026']);
    rerender(
      <LocaleProvider locale="en-US">
        <Calendar aria-label="Kalender" today="2026-12-06" />
        <DateField label="Day" defaultValue="2026-11-25" />
      </LocaleProvider>,
    );
    expect(within(screen.getByRole('application', { name: /Kalender/ })).getByRole('heading').textContent).toMatch(/December 2026/);
    expect(segments('Day').map((segment) => segment.textContent)).toEqual(['11', '25', '2026']);
  });
});

