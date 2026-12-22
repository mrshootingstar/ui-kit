import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DateTimePicker, displayFormatOptions } from './DateTimePicker';

describe('DateTimePicker field', () => {
  it('shows day and time segments and reports the moment to the minute', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<DateTimePicker label="Starts" defaultValue="2026-12-06T07:00" onChange={onChange} hourCycle={24} today="2026-12-01" />);
    const segments = screen.getAllByRole('spinbutton');
    expect(segments.map((segment) => segment.getAttribute('data-type') ?? segment.dataset.type)).toEqual(expect.arrayContaining(['hour', 'minute']));
    await user.click(screen.getByRole('button', { name: /Show calendar/ }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /December 8, 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-08T07:00');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('sets the time from the time field in the popover', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<DateTimePicker label="Starts" defaultValue="2026-12-06T07:00" onChange={onChange} hourCycle={24} defaultOpen timeLabel="At" />);
    const dialog = await screen.findByRole('dialog');
    const time = within(dialog).getByRole('group', { name: 'At' });
    const [hour] = within(time).getAllByRole('spinbutton');
    await user.click(hour!);
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith('2026-12-06T08:00');
  });
});

describe('DateTimePicker display', () => {
  it('shows the moment as a figure on a button named by the label and the moment', () => {
    render(<DateTimePicker variant="display" label="When" value="2026-12-06T07:00" hourCycle={12} description="Times in Los Angeles time" />);
    expect(screen.queryAllByRole('spinbutton')).toHaveLength(0);
    const button = screen.getByRole('button', { name: /^When .*Dec.*6.*7:00/ });
    expect(button).toHaveClass('kit-date-time-picker__trigger');
    expect(button.querySelector('.kit-date-time-picker__figure')).toHaveTextContent(/7:00\s?AM/);
    expect(screen.getByText('Times in Los Angeles time')).toBeInTheDocument();
  });

  it.each([
    ['aria-label', { 'aria-label': 'Post time' }, /^Post time .*Dec.*6/],
    ['aria-labelledby', { 'aria-labelledby': 'outside' }, /^Outside heading .*Dec.*6/],
  ] as const)('names the display button from %s and references only rendered elements', (_, naming, name) => {
    render(
      <>
        <h2 id="outside">Outside heading</h2>
        <DateTimePicker variant="display" value="2026-12-06T07:00" {...naming} />
      </>,
    );
    const button = screen.getByRole('button', { name });
    for (const id of button.getAttribute('aria-labelledby')!.split(' ')) expect(document.getElementById(id)).not.toBeNull();
  });

  it('marks the compact size and the inline description on the root, display variant only', () => {
    const { container, rerender } = render(<DateTimePicker variant="display" label="When" size="compact" descriptionPlacement="inline" description="Reason" />);
    const root = container.querySelector('.kit-date-time-picker')!;
    expect(root).toHaveAttribute('data-size', 'compact');
    expect(root).toHaveAttribute('data-description', 'inline');
    rerender(<DateTimePicker label="When" size="compact" descriptionPlacement="inline" description="Reason" />);
    expect(root).not.toHaveAttribute('data-size');
    expect(root).not.toHaveAttribute('data-description');
  });

  it('shows the placeholder while empty and opens the month and time field', async () => {
    const user = userEvent.setup();
    render(<DateTimePicker variant="display" label="When" placeholder="Pick a time" description="Times in Los Angeles time" />);
    const button = screen.getByRole('button', { name: 'When Pick a time' });
    await user.click(button);
    const dialog = await screen.findByRole('dialog');
    expect(dialog.querySelector('.kit-calendar')).not.toBeNull();
    expect(within(dialog).getByRole('group', { name: 'Time' })).toBeInTheDocument();
    expect(within(dialog).getByText('Times in Los Angeles time')).toBeInTheDocument();
  });

  it('commits the chosen day with the typed time', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<DateTimePicker variant="display" label="When" defaultValue="2026-12-06T07:00" hourCycle={24} onChange={onChange} defaultOpen />);
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: /December 9, 2026/ }));
    expect(onChange).toHaveBeenLastCalledWith('2026-12-09T07:00');
  });

  it('is disabled with the field', () => {
    render(<DateTimePicker variant="display" label="When" value="2026-12-06T07:00" isDisabled />);
    expect(screen.getByRole('button', { name: /When/ })).toBeDisabled();
  });
});

describe('DateTimePicker displayFormat (#211)', () => {
  const figure = (container: HTMLElement) => container.querySelector('.kit-date-time-picker__figure')!.textContent!.replace(/\s/g, ' ');

  it('keeps the default figure when left out', () => {
    const { container } = render(<DateTimePicker variant="display" label="When" value="2026-12-19T07:00" locale="en-US" />);
    expect(figure(container)).toBe('Sat, Dec 19, 7:00 AM');
    expect(displayFormatOptions(undefined, undefined)).toEqual({ weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
    expect(displayFormatOptions(undefined, 24)).toMatchObject({ hourCycle: 'h23' });
  });

  it('formats the figure with the given parts, in the locale\'s order', () => {
    const parts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' };
    const { container, rerender } = render(<DateTimePicker variant="display" label="When" value="2026-12-19T07:00" locale="en-GB" hourCycle={12} displayFormat={parts} />);
    expect(figure(container)).toBe('Sat 19 Dec, 7:00 am');
    rerender(<DateTimePicker variant="display" label="When" value="2026-12-19T07:00" locale="en-US" displayFormat={{ month: 'long', day: 'numeric' }} />);
    expect(figure(container)).toBe('December 19');
    expect(screen.getByRole('button', { name: 'When December 19' })).toBeInTheDocument();
  });

  it('lets the options set the hour cycle and ignores a time zone', () => {
    expect(displayFormatOptions({ hour: 'numeric', hour12: false }, 12)).toEqual({ hour: 'numeric', hour12: false, timeZone: 'UTC' });
    expect(displayFormatOptions({ hour: 'numeric', timeZone: 'Asia/Tokyo', timeZoneName: 'short' }, 24)).toEqual({ hour: 'numeric', timeZone: 'UTC', hourCycle: 'h23' });
    const { container } = render(<DateTimePicker variant="display" label="When" value="2026-12-19T07:00" locale="en-US" displayFormat={{ hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Tokyo' }} />);
    expect(figure(container)).toBe('7:00 AM');
  });
});

describe('DateTimePicker formatDisplay (#222)', () => {
  it('writes the figure and the button name from the moment, over displayFormat, and leaves the placeholder alone', () => {
    const formatDisplay = vi.fn(() => 'Mon 21 Dec, 7:15 PM');
    const props = { variant: 'display', label: 'When', placeholder: 'Choose a time', displayFormat: { month: 'long' }, formatDisplay } as const;
    const { rerender } = render(<DateTimePicker {...props} value={null} />);
    expect(screen.getByRole('button', { name: 'When Choose a time' })).toBeInTheDocument();
    expect(formatDisplay).not.toHaveBeenCalled();
    rerender(<DateTimePicker {...props} value="2026-12-21T19:15" />);
    expect(screen.getByRole('button', { name: 'When Mon 21 Dec, 7:15 PM' })).toBeInTheDocument();
    expect(formatDisplay).toHaveBeenLastCalledWith('2026-12-21T19:15');
  });
});

describe('DateTimePicker segment targets (#188)', () => {
  it('gives every editable segment, and no literal, the 24px target floor', () => {
    render(<DateTimePicker label="Starts" defaultValue="2026-12-06T07:00" hourCycle={12} />);
    const types = screen.getAllByRole('spinbutton').map((segment) => segment.dataset.type);
    expect(types).toEqual(expect.arrayContaining(['hour', 'minute', 'dayPeriod']));
    expect(types).not.toContain('literal');
    const css = readFileSync(join(import.meta.dirname, 'Calendar.css'), 'utf8');
    const rule = css.slice(css.indexOf('.kit-date-field__segment:not([data-type="literal"]) {')).split('}')[0]!;
    for (const side of ['min-inline-size', 'min-block-size']) {
      expect(rule).toContain(`${side}: max(var(--kit-comp-calendar-segment-target, var(--kit-sys-target-floor)), var(--kit-sys-target-floor));`);
    }
  });
});

