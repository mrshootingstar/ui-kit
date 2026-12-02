import type { WordMeasurePort } from '../../../ports';
/**
 * The one scale for a row of labels at which its widest word fits on one line: 1 when every word
 * already fits, never above 1 and never below `floor`. Word widths are at scale 1. Rounded down to
 * a thousandth, so the word still fits and measuring noise does not re-render.
 */
export declare function labelFitScale(availableWidth: number, wordWidths: readonly number[], floor: number): number;
/** The floor for `labelFitScale`: the scale that brings a label back to its size at 100% text. */
export declare function labelFitFloor(rootFontSize: number): number;
/**
 * The scale the labels matching `labels` inside `container` take so that no word breaks inside,
 * measured through `measure` while mounted and again when `text` (the labels' words) changes.
 * 1 until measured, and always 1 without `labels`.
 */
export declare function useLabelFit(measure: WordMeasurePort, container: Element | null, labels: string | undefined, text: string): number;
