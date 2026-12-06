/** A legend step: `none` for zero, then 1 to 4 over equal parts of (0, max]. No data is its own look, `empty`. */
export type HeatStep = { step: 'none' | '1' | '2' | '3' | '4'; from: number; to: number };

const parts = 4;

/** The steps for values up to `max`: one per part, or only `none` when nothing is above zero. */
export function heatSteps(max: number): HeatStep[] {
  const none: HeatStep = { step: 'none', from: 0, to: 0 };
  if (!(max > 0)) return [none];
  const size = max / parts;
  return [none, ...Array.from({ length: parts }, (_, index) => ({ step: String(index + 1) as HeatStep['step'], from: index * size, to: (index + 1) * size }))];
}

/** The step a value falls in: `empty` for no data, `none` for zero or less, otherwise the part whose upper edge it reaches. */
export function heatStep(value: number | null, steps: readonly HeatStep[]): HeatStep['step'] | 'empty' {
  if (value === null || Number.isNaN(value)) return 'empty';
  if (!(value > 0)) return 'none';
  return steps.find((step) => step.step !== 'none' && value <= step.to)?.step ?? steps.at(-1)!.step;
}
