import type { WordMeasurePort } from '../../../ports';
/**
 * The one scale for a row of labels at which its widest word fits on one line: 1 when every word
 * already fits, never above 1 and never below `floor`. Word widths are at scale 1. Rounded down to
 * a thousandth, so the word still fits and measuring noise does not re-render.
 */
export declare function labelFitScale(availableWidth: number, wordWidths: readonly number[], floor: number): number;
/** How a row of labels is drawn: shrunk by `scale`, or not shown at all (`hidden`) when even the floor cannot fit the widest word. */
export type LabelFit = {
    scale: number;
    hidden: boolean;
};
/**
 * The row's fit: `labelFitScale`, and hidden when the widest word, shrunk to the floor (or kept at
 * scale 1 when the floor is above 1), is still wider than the room. All labels share one fit, so
 * they are shown or hidden together. Word widths are at scale 1.
 */
export declare function labelFit(availableWidth: number, wordWidths: readonly number[], floor: number): LabelFit;
/** The floor for `labelFitScale`: the scale that brings a label back to its size at 100% text. */
export declare function labelFitFloor(rootFontSize: number): number;
/**
 * The fit of the labels matching `labels` inside `container`, so that no word breaks inside,
 * measured through `measure` while mounted and again when `text` (the labels' words) changes.
 * Full size and shown until measured, and always without `labels`.
 */
export declare function useLabelFit(measure: WordMeasurePort, container: Element | null, labels: string | undefined, text: string): LabelFit;
