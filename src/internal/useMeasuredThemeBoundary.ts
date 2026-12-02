import { useCallback, useState } from 'react';
import type { ThemeContainerPort } from '../ports';

type Measured = { boundary: Element | undefined };

/**
 * A callback ref for an overlay's anchor, the nearest theme boundary around it, and whether the
 * anchor has been measured yet. An overlay that may mount already open renders only once measured,
 * so it portals straight to the boundary; a first portal to the body would leave the app hidden
 * from assistive technology.
 */
export function useMeasuredThemeBoundary<T extends Element>(themeContainer: ThemeContainerPort) {
  const [measured, setMeasured] = useState<Measured>();
  const anchorRef = useCallback(
    (node: T | null) => {
      if (node) setMeasured({ boundary: themeContainer.around(node) });
    },
    [themeContainer],
  );
  return [anchorRef, measured?.boundary, measured !== undefined] as const;
}
