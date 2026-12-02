/** A value the meter can count: negative, NaN and infinite values count as 0. */
export const countable = (value: number) => (Number.isFinite(value) && value > 0 ? value : 0);

/**
 * Whole percents of each value's share of the total that always sum to 100 (largest remainder:
 * each share is rounded down, and the points left over go to the largest remainders, earlier
 * segments first on a tie). A zero total gives all zeros. Negative, NaN and infinite values
 * are clamped to 0.
 */
export function stackedMeterPercents(values: readonly number[]): number[] {
  const counts = values.map(countable);
  const total = counts.reduce((sum, value) => sum + value, 0);
  if (total === 0) return counts.map(() => 0);
  const exact = counts.map((value) => (value / total) * 100);
  const percents = exact.map(Math.floor);
  const leftover = 100 - percents.reduce((sum, value) => sum + value, 0);
  const byRemainder = exact
    .map((value, index) => ({ index, remainder: value - percents[index]! }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (const { index } of byRemainder.slice(0, leftover)) percents[index]! += 1;
  return percents;
}
