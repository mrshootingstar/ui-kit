import { describe, expect, it } from 'vitest';
import { dateTimeParts, movedPlace, nextMove, nowOffset, placeEntries, slotDateTime, slotIndex, slotKey, slotStarts } from './hours';

describe('slots', () => {
  it('runs from the start hour up to the end hour, a slot length apart', () => {
    expect(slotStarts(9, 11, 30)).toEqual([540, 570, 600, 630]);
    expect(slotStarts(0, 24, 30)).toHaveLength(48);
    expect(slotStarts(8, 10, 45)).toEqual([480, 525, 570]);
    expect(slotStarts(12, 12, 30)).toEqual([]);
  });

  it('turns a slot into a local date-time and back, in wall-clock time across a daylight-saving change', () => {
    expect(slotDateTime('2026-12-08', 570)).toBe('2026-12-08T09:30:00');
    // 29 March 2026 springs forward in much of Europe; 1 November 2026 falls back in North America.
    expect(slotStarts(0, 24, 30).map((minutes) => slotDateTime('2026-03-29', minutes)).slice(4, 7)).toEqual(['2026-03-29T02:00:00', '2026-03-29T02:30:00', '2026-03-29T03:00:00']);
    expect(slotStarts(0, 24, 60).map((minutes) => slotDateTime('2026-11-01', minutes))).toHaveLength(24);
    expect(dateTimeParts('2026-11-01T01:30')).toEqual({ day: '2026-11-01', minutes: 90 });
    expect(dateTimeParts(slotDateTime('2026-03-29', 150))).toEqual({ day: '2026-03-29', minutes: 150 });
    expect(dateTimeParts('not a time')).toBeNull();
  });

  it('finds the slot that holds a time, clamped to the first and last', () => {
    const starts = slotStarts(9, 11, 30);
    expect([slotIndex(starts, 540), slotIndex(starts, 569), slotIndex(starts, 570), slotIndex(starts, 300), slotIndex(starts, 1300)]).toEqual([0, 0, 1, 0, 3]);
  });
});

describe('placeEntries', () => {
  const at = (id: string, start?: string, day = start?.slice(0, 10) ?? '2026-12-08') => ({ id, day, minutes: 0, start });
  const days = ['2026-12-08', '2026-12-09'];
  const starts = slotStarts(8, 12, 30);

  it('puts timed entries in their slot in time order, side by side, and the rest in their day', () => {
    const { allDay, slots } = placeEntries(
      [at('b', '2026-12-08T09:10'), at('a', '2026-12-08T09:00'), at('c', '2026-12-08T09:30'), at('d'), at('e', '2026-12-09T08:00'), at('gone', '2026-12-20T09:00')],
      days,
      starts,
    );
    expect(slots.get(slotKey('2026-12-08', 2))!.map((entry) => entry.id)).toEqual(['a', 'b']);
    expect(slots.get(slotKey('2026-12-08', 3))!.map((entry) => entry.id)).toEqual(['c']);
    expect(slots.get(slotKey('2026-12-09', 0))!.map((entry) => entry.id)).toEqual(['e']);
    expect([...allDay].map(([day, list]) => [day, list.map((entry) => entry.id)])).toEqual([['2026-12-08', ['d']]]);
    expect([...slots.values()].flat().some((entry) => entry.id === 'gone')).toBe(false);
  });

  it('clamps entries outside the hours shown to the first and last slot', () => {
    const { slots } = placeEntries([at('early', '2026-12-08T06:00'), at('late', '2026-12-08T22:00')], days, starts);
    expect(slots.get(slotKey('2026-12-08', 0))!.map((entry) => entry.id)).toEqual(['early']);
    expect(slots.get(slotKey('2026-12-08', 7))!.map((entry) => entry.id)).toEqual(['late']);
  });
});

describe('nowOffset', () => {
  it('is the slot and how far through it, or null outside the hours shown', () => {
    const starts = slotStarts(8, 12, 30);
    expect(nowOffset(starts, 30, 555)).toEqual({ index: 2, fraction: 0.5 });
    expect(nowOffset(starts, 30, 479)).toBeNull();
    expect(nowOffset(starts, 30, 720)).toBeNull();
  });
});

describe('movedPlace', () => {
  const move = (key: Parameters<typeof movedPlace>[0], day: string, row: number, firstRow: -1 | 0 = -1, rtl = false) => movedPlace(key, { day, row }, 8, firstRow, rtl, 'en-GB', 'mon');

  it('moves a row up and down between the head and the last slot, and a day sideways in the reading direction', () => {
    expect(move('ArrowDown', '2026-12-08', -1)).toEqual({ day: '2026-12-08', row: 0 });
    expect(move('ArrowUp', '2026-12-08', 0)).toEqual({ day: '2026-12-08', row: -1 });
    expect(move('ArrowUp', '2026-12-08', 0, 0)).toBeNull();
    expect(move('ArrowUp', '2026-12-08', -1)).toBeNull();
    expect(move('ArrowDown', '2026-12-08', 7)).toBeNull();
    expect(move('ArrowRight', '2026-12-08', 3)).toEqual({ day: '2026-12-09', row: 3 });
    expect(move('ArrowRight', '2026-12-08', 3, -1, true)).toEqual({ day: '2026-12-07', row: 3 });
    expect(move('End', '2026-12-08', 2)).toEqual({ day: '2026-12-13', row: 2 });
    expect(move('PageDown', '2026-12-08', 2)).toEqual({ day: '2026-12-15', row: 2 });
  });
});

describe('nextMove', () => {
  it('starts, drops somewhere new with a move to report, drops in place or cancels with none', () => {
    const moving = nextMove({ kind: 'idle' }, { type: 'start', id: 'a', from: '2026-12-08T09:00:00' }).state;
    expect(moving).toEqual({ kind: 'moving', id: 'a', from: '2026-12-08T09:00:00' });
    expect(nextMove(moving, { type: 'drop', to: '2026-12-08T10:00:00' })).toEqual({ state: { kind: 'idle' }, moved: { id: 'a', to: '2026-12-08T10:00:00' } });
    expect(nextMove(moving, { type: 'drop', to: '2026-12-08T09:00:00' })).toEqual({ state: { kind: 'idle' } });
    expect(nextMove(moving, { type: 'cancel' })).toEqual({ state: { kind: 'idle' } });
    expect(nextMove({ kind: 'idle' }, { type: 'drop', to: '2026-12-08T10:00:00' })).toEqual({ state: { kind: 'idle' } });
  });
});
