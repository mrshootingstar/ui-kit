import { describe, expect, it } from 'vitest';
import { byDay, inMonth, mostUrgent, movedDay, movedRow, shownDays } from './days';

describe('shownDays', () => {
  it('is the week around the anchor from its first day', () => {
    expect(shownDays('week', '2026-12-09', 'en-GB', 'mon')).toEqual(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']);
    expect(shownDays('week', '2026-12-09', 'en-US', 'sun')[0]).toBe('2026-12-06');
  });

  it('is the whole weeks that cover the month: five for December 2026, six for August 2026', () => {
    const december = shownDays('month', '2026-12-20', 'en-GB', 'mon');
    expect([december.length, december[0], december.at(-1)]).toEqual([35, '2026-11-30', '2027-01-03']);
    expect(shownDays('month', '2026-08-01', 'en-GB', 'mon')).toHaveLength(42);
  });
});

describe('movedDay', () => {
  const move = (key: Parameters<typeof movedDay>[0], day: string, view: 'week' | 'month' = 'month', rtl = false) => movedDay(key, day, view, rtl, 'en-GB', 'mon');

  it('follows the reading direction, moves a week up and down in the month only, and pages by week or month', () => {
    expect(move('ArrowRight', '2026-12-31')).toBe('2027-01-01');
    expect(move('ArrowRight', '2026-12-10', 'month', true)).toBe('2026-12-09');
    expect(move('ArrowDown', '2026-12-10')).toBe('2026-12-17');
    expect(move('ArrowDown', '2026-12-10', 'week')).toBeNull();
    expect([move('Home', '2026-12-10'), move('End', '2026-12-10')]).toEqual(['2026-12-07', '2026-12-13']);
    expect([move('PageDown', '2026-12-10', 'week'), move('PageUp', '2026-12-10')]).toEqual(['2026-12-17', '2026-11-10']);
  });
});

describe('movedRow', () => {
  it('moves a day with Up and Down, and leaves every other key alone', () => {
    expect([movedRow('ArrowUp', '2026-12-10'), movedRow('ArrowDown', '2026-12-31'), movedRow('ArrowRight', '2026-12-10')]).toEqual(['2026-12-09', '2027-01-01', null]);
  });
});

describe('grouping and urgency', () => {
  it('groups entries by day in time order and finds the most urgent status', () => {
    const groups = byDay([
      { id: 'b', day: '2026-12-09', minutes: 600 },
      { id: 'c', day: '2026-12-10', minutes: 60 },
      { id: 'a', day: '2026-12-09', minutes: 540 },
    ]);
    expect([...groups].map(([day, list]) => [day, list.map((entry) => entry.id)])).toEqual([
      ['2026-12-09', ['a', 'b']],
      ['2026-12-10', ['c']],
    ]);
    expect(mostUrgent(['done', 'draft', 'attention'])).toBe('attention');
    expect(mostUrgent([])).toBeUndefined();
    expect([inMonth('2026-11-30', '2026-12-09'), inMonth('2026-12-31', '2026-12-09')]).toEqual([false, true]);
  });
});
