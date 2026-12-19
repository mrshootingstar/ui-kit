/** A value the meter can count: negative, NaN and infinite values count as 0. */
export declare const countable: (value: number) => number;
/**
 * Whole percents of each value's share of the total that always sum to 100 (largest remainder:
 * each share is rounded down, and the points left over go to the largest remainders, earlier
 * segments first on a tie). A zero total gives all zeros. Negative, NaN and infinite values
 * are clamped to 0.
 */
export declare function stackedMeterPercents(values: readonly number[]): number[];
