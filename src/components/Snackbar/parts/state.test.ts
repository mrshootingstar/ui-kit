import { describe, expect, it } from 'vitest';
import { clampDuration, close, initialSnackbarState, msUntilExpiry, releaseLostFocus, setHold, show, snackbarDuration, type SnackbarState } from './state';

type Step = [at: number, change: (state: SnackbarState, now: number) => SnackbarState];

/** Runs a timeline and records, after each step, what is shown and how long until it times out. */
function trace(steps: Step[]) {
  let state = initialSnackbarState;
  return steps.map(([at, change]) => {
    state = change(state, at);
    return [at, state.shown?.label ?? null, msUntilExpiry(state, at)];
  });
}

describe('snackbar transitions (golden timelines)', () => {
  it('counts down from its own time', () => {
    expect(trace([[0, (s, now) => show(s, { label: 'Saved' }, now)], [2500, (s) => s], [6000, (s) => s]])).toEqual([
      [0, 'Saved', 6000],
      [2500, 'Saved', 3500],
      [6000, 'Saved', 0],
    ]);
  });

  it('pauses while held and resumes with what was left; two holds need both released', () => {
    expect(
      trace([
        [0, (s, now) => show(s, { label: 'Saved', durationMs: 5000 }, now)],
        [1000, (s, now) => setHold(s, 'hover', true, now)],
        [3000, (s, now) => setHold(s, 'focus', true, now)],
        [4000, (s, now) => setHold(s, 'hover', false, now)],
        [9000, (s, now) => setHold(s, 'focus', false, now)],
        [10_000, (s) => s],
      ]),
    ).toEqual([
      [0, 'Saved', 5000],
      [1000, 'Saved', null],
      [3000, 'Saved', null],
      [4000, 'Saved', null],
      [9000, 'Saved', 4000],
      [10_000, 'Saved', 3000],
    ]);
  });

  it('replaces the shown message with a fresh full time, keeping holds', () => {
    expect(
      trace([
        [0, (s, now) => show(s, { label: 'First' }, now)],
        [5000, (s, now) => show(s, { label: 'Second', durationMs: 4000 }, now)],
        [6000, (s, now) => setHold(s, 'hover', true, now)],
        [7000, (s, now) => show(s, { label: 'Third' }, now)],
        [8000, (s, now) => setHold(s, 'hover', false, now)],
      ]),
    ).toEqual([
      [0, 'First', 6000],
      [5000, 'Second', 4000],
      [6000, 'Second', null],
      [7000, 'Third', null],
      [8000, 'Third', 6000],
    ]);
  });

  it('a replacement that removes the focused action releases the focus hold; one that keeps it does not', () => {
    expect(
      trace([
        [0, (s, now) => show(s, { label: 'Deleted', action: { label: 'Undo', onPress: () => {} } }, now)],
        [1000, (s, now) => setHold(s, 'focus', true, now)],
        [2000, (s, now) => show(s, { label: 'Archived', action: { label: 'Undo', onPress: () => {} } }, now)],
        [2000, (s, now) => releaseLostFocus(s, true, now)],
        [3000, (s, now) => show(s, { label: 'Saved' }, now)],
        [3000, (s, now) => releaseLostFocus(s, false, now)],
        [9000, (s) => s],
      ]),
    ).toEqual([
      [0, 'Deleted', 6000],
      [1000, 'Deleted', null],
      [2000, 'Archived', null],
      [2000, 'Archived', null],
      [3000, 'Saved', null],
      [3000, 'Saved', 6000],
      [9000, 'Saved', 0],
    ]);
  });

  it('never runs out while persistent, and closing clears everything but the key count', () => {
    let state = show(initialSnackbarState, { label: 'Offline', durationMs: null }, 0);
    expect(msUntilExpiry(state, 60_000)).toBeNull();
    state = close(setHold(state, 'focus', true, 1));
    expect(state).toEqual({ ...initialSnackbarState, lastKey: 1 });
  });
});

describe('clampDuration (edge validation)', () => {
  it.each([
    [undefined, snackbarDuration.default],
    [null, null],
    [Number.NaN, snackbarDuration.default],
    [Number.POSITIVE_INFINITY, snackbarDuration.default],
    [-5, snackbarDuration.min],
    [1000, snackbarDuration.min],
    [7000, 7000],
    [60_000, snackbarDuration.max],
  ])('%s -> %s', (input, expected) => {
    expect(clampDuration(input)).toBe(expected);
  });
});
