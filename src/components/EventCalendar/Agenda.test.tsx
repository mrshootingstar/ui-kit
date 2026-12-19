import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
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

  it('loads an end on sight by default, and only from its button when autoLoad turns it off', async () => {
    const onLoadEarlier = vi.fn();
    const onLoadLater = vi.fn();
    render(<Agenda {...base} hasEarlier hasLater onLoadEarlier={onLoadEarlier} onLoadLater={onLoadLater} autoLoad={{ later: false }} />);
    expect(onLoadEarlier).toHaveBeenCalledTimes(1);
    expect(onLoadLater).not.toHaveBeenCalled();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Load later' }));
    expect(onLoadLater).toHaveBeenCalledTimes(1);
  });

  it('collapses only the empty days the app has read whole', () => {
    render(
      <Agenda
        {...base}
        entries={[entry('a', '2026-12-09', 600), entry('b', '2026-12-15', 600)]}
        emptyRuns="collapse"
        emptyRunLabel={(from, to) => `Nothing ${from} to ${to}`}
        coveredDays={(day) => day !== '2026-12-12'}
      />,
    );
    expect(screen.getAllByText(/^Nothing /).map((line) => line.textContent)).toEqual(['Nothing 2026-12-10 to 2026-12-11', 'Nothing 2026-12-13 to 2026-12-14']);
  });

  it('says a repeating entry repeats after its status, with one repeat glyph even when projected', () => {
    const { container } = render(<Agenda {...base} entries={[{ ...entry('r', '2026-12-09', 600), repeats: 'Repeats' }, { ...entry('p', '2026-12-09', 700, 'projected'), repeats: 'Repeats' }]} />);
    expect(screen.getByRole('link', { name: /Post r/ }).textContent).toMatch(/scheduled, Repeats$/);
    const glyphs = (id: string) => screen.getByRole('link', { name: new RegExp(`Post ${id}`) }).querySelectorAll('svg[data-status="projected"]').length;
    expect(glyphs('r')).toBe(1);
    expect(glyphs('p')).toBe(1);
    expect(container.querySelectorAll('.kit-event__repeats')).toHaveLength(1);
  });
});

describe('Agenda initial scroll (#186)', () => {
  afterEach(() => Reflect.deleteProperty(Element.prototype, 'scrollIntoView'));
  // A page a router has scrolled: the document's scroller stands `top` pixels from its start.
  const scrolled = (top: number) => {
    Object.defineProperty(document, 'scrollingElement', { configurable: true, get: () => ({ scrollTop: top }) });
    return () => Reflect.deleteProperty(document, 'scrollingElement');
  };
  const intoView = () => {
    const spy = vi.fn();
    Element.prototype.scrollIntoView = spy;
    return spy;
  };

  it('scrolls the initial day to the top while the page is at its start', () => {
    const spy = intoView();
    render(<Agenda {...base} />);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.contexts[0]).toBe(screen.getByRole('region', { name: /Day 2026-12-09/ }));
  });

  it('keeps a position already restored when its entries arrive, and scrolls only once', () => {
    const spy = intoView();
    const { rerender } = render(<Agenda {...base} entries={[]} />);
    const restore = scrolled(400);
    try {
      rerender(<Agenda {...base} />);
      rerender(<Agenda {...base} entries={[...base.entries, entry('more', '2026-12-13', 600)]} />);
      expect(spy).not.toHaveBeenCalled();
    } finally {
      restore();
    }
  });

  it('scrolls anyway with initialScroll="day", and never with "none"', () => {
    const restore = scrolled(400);
    try {
      const spy = intoView();
      const { unmount } = render(<Agenda {...base} initialScroll="day" />);
      expect(spy).toHaveBeenCalledTimes(1);
      unmount();
      spy.mockClear();
      restore();
      render(<Agenda {...base} initialScroll="none" />);
      expect(spy).not.toHaveBeenCalled();
    } finally {
      restore();
    }
  });
});

