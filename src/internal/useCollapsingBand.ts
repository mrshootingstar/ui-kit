import { useEffect, useRef, useState } from 'react';
import type { BandPosition, ScrollPort } from '../ports';

const unmeasured: BandPosition = { collapsed: false, bandSize: 0 };

/**
 * Refs for a large top app bar's bar row and band, plus where the band sits: its size, and whether
 * it has scrolled fully under the row. Scrolling is watched through `scroll` while mounted.
 */
export function useCollapsingBand<Bar extends Element, Band extends Element>(scroll: ScrollPort) {
  const barRef = useRef<Bar>(null);
  const bandRef = useRef<Band>(null);
  const [position, setPosition] = useState(unmeasured);
  useEffect(() => {
    const bar = barRef.current;
    const band = bandRef.current;
    if (!bar || !band) return undefined;
    return scroll.watchBand(bar, band, (next) =>
      setPosition((current) => (current.collapsed === next.collapsed && current.bandSize === next.bandSize ? current : next)),
    );
  }, [scroll]);
  return { barRef, bandRef, ...position };
}
