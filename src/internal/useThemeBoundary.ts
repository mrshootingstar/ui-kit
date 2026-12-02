import { useCallback, useState, type Ref } from 'react';
import type { ThemeContainerPort } from '../ports';
import { assignRef } from './assignRef';

/**
 * A callback ref for an overlay's anchor, plus the nearest theme boundary around it, so the
 * overlay can portal there and keep the scoped tokens. Forwards the node to `ref`.
 */
export function useThemeBoundary<T extends Element>(themeContainer: ThemeContainerPort, ref?: Ref<T>) {
  const [boundary, setBoundary] = useState<Element>();
  const anchorRef = useCallback(
    (node: T | null) => {
      setBoundary(themeContainer.around(node));
      assignRef(ref, node);
    },
    [ref, themeContainer],
  );
  return [anchorRef, boundary] as const;
}
