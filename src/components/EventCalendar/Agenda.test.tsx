import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Agenda, type AgendaProps } from './Agenda';
import type { EventEntry } from './Entry';

const entry = (id: string, day: string, minutes: number, status: EventEntry['status'] = 'scheduled'): EventEntry => ({
  id,
  day,
  time: `${minutes / 60}:00`,
  minutes,
  title: `Post ${id}`,
  marks: [],
  status,
  statusLabel: status,
  href: `#${id}`,
});

const base: AgendaProps = {
  entries: [entry('late', '2026-12-09', 900), entry('early', '2026-12-09', 480), entry('next', '2026-12-12', 600), entry('before', '2026-12-08', 600)],
  today: '2026-12-09',
  summarize: (_day, list) => `${list.length} posts`,
  dayLabel: (day) => `Day ${day}`,
  todayLabel: 'Today',
  earlierLabel: 'Load earlier',
  laterLabel: 'Load later',
  jumpToTodayLabel: 'Jump to today',
  label: 'Agenda',
};

describe('Agenda', () => {
  it('groups days in order as sections with an h3 and a list, today named by its word', () => {
    render(<Agenda {...base} />);
    const headings = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
    expect(headings).toEqual(['Day 2026-12-08' + '1 posts', 'Day 2026-12-09' + 'Today' + '2 posts', 'Day 2026-12-12' + '1 posts']);
    const today = screen.getByRole('region', { name: /Day 2026-12-09/ });
    expect(within(today).getAllByRole('link').map((link) => link.textContent)).toEqual(['8:00Post earlyscheduled', '15:00Post latescheduled']);
  });

  it('draws the now line between earlier and later rows and marks earlier rows', () => {
    const { container } = render(<Agenda {...base} nowMinutes={600} nowLabel={() => 'Now 10:00'} />);
    const items = [...container.querySelectorAll('.kit-agenda__day[data-today] .kit-agenda__rows > li')];
    expect(items.map((item) => item.textContent)).toEqual(['8:00Post earlyscheduled', 'Now 10:00', '15:00Post latescheduled']);
    expect(items.map((item) => item.hasAttribute('data-past'))).toEqual([true, false, false]);
  });

  it('collapses empty runs into one line, keeps the action outside the link, and shows ends and the empty state', () => {
    const onLoadLater = vi.fn();
    const { rerender } = render(
      <Agenda
        {...base}
        emptyRuns="collapse"
        emptyRunLabel={(from, to) => `Nothing ${from} to ${to}`}
        entryAction={(item) => <button type="button">{`Fix ${item.id}`}</button>}
        hasLater
        onLoadLater={onLoadLater}
        endEarlierLabel="Nothing earlier"
      />,
    );
    expect(screen.getByText('Nothing 2026-12-10 to 2026-12-11')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Fix next' }).closest('a')).toBeNull();
    expect(screen.getByText('Nothing earlier')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Load later' })).toBeInTheDocument();
    rerender(<Agenda {...base} entries={[]} empty={<p>Nothing yet</p>} />);
    expect(screen.getByText('Nothing yet')).toBeInTheDocument();
  });

  it('keeps one row in the tab order, starting from today', () => {
    render(<Agenda {...base} />);
    const tabbable = screen.getAllByRole('link').filter((link) => link.tabIndex === 0);
    expect(tabbable.map((link) => link.textContent)).toEqual(['8:00Post earlyscheduled']);
  });
});
