import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RowEdges, RowScrollPort } from '../../ports';

const fits: RowEdges = { start: false, end: false };

/**
 * A ref for a sideways-scrolling row, whether more of it lies past each edge, and a way to page it.
 * With `reveal` set, the item matching `currentSelector` is scrolled into view on mount and whenever `current` changes.
 */
export function useRowOverflow<Row extends HTMLElement>(port: RowScrollPort, current: string, reveal: boolean, currentSelector: string) {
  const rowRef = useRef<Row>(null);
  const [edges, setEdges] = useState(fits);
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;
    return port.watchRow(row, (next) => setEdges((was) => (was.start === next.start && was.end === next.end ? was : next)));
  }, [port]);
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (reveal && row) port.reveal(row, currentSelector);
  }, [port, current, reveal, currentSelector]);
  const page = (toward: 'start' | 'end') => {
    if (rowRef.current) port.page(rowRef.current, toward);
  };
  return { rowRef, edges, page };
}
