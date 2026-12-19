import { useCallback, useLayoutEffect, useRef, type Ref } from 'react';
import type { AnnouncementPort } from '../ports';
import { assignRef } from './assignRef';

/**
 * A callback ref for a control React Aria may announce by reference (its pending state). When the control
 * unmounts, its announcements are dropped, so none is left naming an id that is gone (#189). Forwards the
 * node to `ref`.
 */
export function useForgetAnnouncements<T extends Element>(announcements: AnnouncementPort, ref?: Ref<T>) {
  const control = useRef<T | null>(null);
  useLayoutEffect(() => {
    const held = control;
    return () => {
      if (held.current) announcements.forget(held.current);
    };
  }, [announcements]);
  return useCallback(
    (node: T | null) => {
      if (node) control.current = node;
      assignRef(ref, node);
    },
    [ref],
  );
}
