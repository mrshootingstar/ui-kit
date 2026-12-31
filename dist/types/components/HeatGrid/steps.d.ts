/** A legend step: `none` for zero, then 1 to 4 over equal parts of (0, max]. No data is its own look, `empty`. */
export type HeatStep = {
    step: 'none' | '1' | '2' | '3' | '4';
    from: number;
    to: number;
};
/** The steps for values up to `max`: one per part, or only `none` when nothing is above zero. */
export declare function heatSteps(max: number): HeatStep[];
/** The step a value falls in: `empty` for no data, `none` for zero or less, otherwise the part whose upper edge it reaches. */
export declare function heatStep(value: number | null, steps: readonly HeatStep[]): HeatStep['step'] | 'empty';
