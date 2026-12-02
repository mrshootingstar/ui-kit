import { describe, expect, it } from 'vitest';
import { labelFit, labelFitFloor, labelFitScale } from './labelFit';

describe('labelFitScale', () => {
  it('is 1 when every word fits', () => {
    expect(labelFitScale(80, [40, 80, 12], 0.5)).toBe(1);
  });

  it('shrinks so the widest word fits, rounded down to a thousandth', () => {
    expect(labelFitScale(80, [40, 120, 12], 0.5)).toBe(0.666);
    expect(labelFitScale(80, [40, 120, 12], 0.5) * 120).toBeLessThanOrEqual(80);
  });

  it('never shrinks below the floor', () => {
    expect(labelFitScale(40, [200], 0.5)).toBe(0.5);
  });

  it('never grows, even with a floor above 1', () => {
    expect(labelFitScale(40, [80], 1.25)).toBe(1);
  });

  it('is 1 before there is anything to measure', () => {
    expect(labelFitScale(0, [120], 0.5)).toBe(1);
    expect(labelFitScale(80, [], 0.5)).toBe(1);
  });
});

describe('labelFitFloor', () => {
  it('brings the label back to its size at a 16px root', () => {
    expect(labelFitFloor(32)).toBe(0.5);
    expect(labelFitFloor(16)).toBe(1);
    expect(labelFitFloor(20)).toBe(0.8);
  });

  it('is 1 when the root size is unknown', () => {
    expect(labelFitFloor(Number.NaN)).toBe(1);
    expect(labelFitFloor(0)).toBe(1);
  });
});

describe('labelFit', () => {
  it('shows the labels while the widest word fits at the floor', () => {
    expect(labelFit(80, [40, 120], 0.5)).toEqual({ scale: 0.666, hidden: false });
    expect(labelFit(60, [120], 0.5)).toEqual({ scale: 0.5, hidden: false });
  });

  it('hides every label when the widest word does not fit even at the floor', () => {
    expect(labelFit(40, [30, 104], 0.5)).toEqual({ scale: 0.5, hidden: true });
    // At 100% text (a phone zoomed to 200%) the floor is 1: no shrinking, so a word wider than its share hides the row.
    expect(labelFit(40, [30, 52], 1)).toEqual({ scale: 1, hidden: true });
  });

  it('never shrinks to fit when the floor is above 1, and hides only on a word wider than the room', () => {
    expect(labelFit(40, [40], 1.25)).toEqual({ scale: 1, hidden: false });
    expect(labelFit(40, [41], 1.25)).toEqual({ scale: 1, hidden: true });
  });

  it('shows the labels before there is anything to measure', () => {
    expect(labelFit(0, [120], 0.5)).toEqual({ scale: 1, hidden: false });
    expect(labelFit(40, [], 0.5)).toEqual({ scale: 1, hidden: false });
  });
});
