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

/** How a row of labels is drawn: shrunk by `scale`, or not shown at all (`hidden`) when even the floor cannot fit the widest word. */
export type LabelFit = { scale: number; hidden: boolean };

/**
 * The row's fit: `labelFitScale`, and hidden when the widest word, shrunk to the floor (or kept at
 * scale 1 when the floor is above 1), is still wider than the room. All labels share one fit, so
 * they are shown or hidden together. Word widths are at scale 1.
 */
export function labelFit(availableWidth: number, wordWidths: readonly number[], floor: number): LabelFit {
  const widest = Math.max(0, ...wordWidths);
  return {
    scale: labelFitScale(availableWidth, wordWidths, floor),
    hidden: availableWidth > 0 && widest * Math.min(1, floor) > availableWidth,
  };
}

/** The floor for `labelFitScale`: the scale that brings a label back to its size at 100% text. */
export function labelFitFloor(rootFontSize: number): number {
  return Number.isFinite(rootFontSize) && rootFontSize > 0 ? defaultRootFontSize / rootFontSize : 1;
}

const unfitted: LabelFit = { scale: 1, hidden: false };

/**
 * The fit of the labels matching `labels` inside `container`, so that no word breaks inside,
 * measured through `measure` while mounted and again when `text` (the labels' words) changes.
 * Full size and shown until measured, and always without `labels`.
 */
export function useLabelFit(measure: WordMeasurePort, container: Element | null, labels: string | undefined, text: string): LabelFit {
  const [fit, setFit] = useState(unfitted);
  // Measurements are taken at the scale on screen, hidden labels included; dividing by it gives the widths at scale 1.
  const shown = useRef(fit.scale);
  useLayoutEffect(() => {
    shown.current = fit.scale;
  }, [fit.scale]);
  useEffect(() => {
    if (!container || labels === undefined) return undefined;
    return measure.watchWords(container, labels, ({ availableWidth, wordWidths, rootFontSize }) => {
      const natural = wordWidths.map((width) => width / shown.current);
      const next = labelFit(availableWidth, natural, labelFitFloor(rootFontSize));
      setFit((last) => (last.scale === next.scale && last.hidden === next.hidden ? last : next));
    });
  }, [measure, container, labels, text]);
  return labels === undefined ? unfitted : fit;
}
