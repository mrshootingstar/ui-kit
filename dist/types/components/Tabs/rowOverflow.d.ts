import type { RowEdges, RowScrollPort } from '../../ports';
/**
 * A ref for a sideways-scrolling row, whether more of it lies past each edge, and a way to page it.
 * With `reveal` set, the item matching `currentSelector` is scrolled into view on mount and whenever `current` changes.
 */
export declare function useRowOverflow<Row extends HTMLElement>(port: RowScrollPort, current: string, reveal: boolean, currentSelector: string): {
    rowRef: import("react").RefObject<Row | null>;
    edges: RowEdges;
    page: (toward: "start" | "end") => void;
};
