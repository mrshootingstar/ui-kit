import type { ScrollPort } from '../ports';
/**
 * Refs for a large top app bar's bar row and band, plus where the band sits: its size, and whether
 * it has scrolled fully under the row. Scrolling is watched through `scroll` while mounted.
 */
export declare function useCollapsingBand<Bar extends Element, Band extends Element>(scroll: ScrollPort): {
    collapsed: boolean;
    bandSize: number;
    barRef: import("react").RefObject<Bar | null>;
    bandRef: import("react").RefObject<Band | null>;
};
