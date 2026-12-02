import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { WordMeasurePort } from '../../../ports';

/** The root font size browsers use at 100% text; labels never shrink below their size there. */
const defaultRootFontSize = 16;

/**
 * The one scale for a row of labels at which its widest word fits on one line: 1 when every word
 * already fits, never above 1 and never below `floor`. Word widths are at scale 1. Rounded down to
 * a thousandth, so the word still fits and measuring noise does not re-render.
 */
export function labelFitScale(availableWidth: number, wordWidths: readonly number[], floor: number): number {
  const widest = Math.max(0, ...wordWidths);
  if (availableWidth <= 0 || widest <= availableWidth) return 1;
  return Math.min(1, Math.max(floor, Math.floor((availableWidth / widest) * 1000) / 1000));
}

/** The floor for `labelFitScale`: the scale that brings a label back to its size at 100% text. */
export function labelFitFloor(rootFontSize: number): number {
  return Number.isFinite(rootFontSize) && rootFontSize > 0 ? defaultRootFontSize / rootFontSize : 1;
}

/**
 * The scale the labels matching `labels` inside `container` take so that no word breaks inside,
 * measured through `measure` while mounted and again when `text` (the labels' words) changes.
 * 1 until measured, and always 1 without `labels`.
 */
export function useLabelFit(measure: WordMeasurePort, container: Element | null, labels: string | undefined, text: string): number {
  const [scale, setScale] = useState(1);
  // Measurements are taken at the scale on screen; dividing by it gives the widths at scale 1.
  const shown = useRef(scale);
  useLayoutEffect(() => {
    shown.current = scale;
  }, [scale]);
  useEffect(() => {
    if (!container || labels === undefined) return undefined;
    return measure.watchWords(container, labels, ({ availableWidth, wordWidths, rootFontSize }) => {
      const natural = wordWidths.map((width) => width / shown.current);
      setScale(labelFitScale(availableWidth, natural, labelFitFloor(rootFontSize)));
    });
  }, [measure, container, labels, text]);
  return labels === undefined ? 1 : scale;
}
