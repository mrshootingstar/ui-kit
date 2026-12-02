import { describe, expect, it } from 'vitest';
import { labelFitFloor, labelFitScale } from './labelFit';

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
