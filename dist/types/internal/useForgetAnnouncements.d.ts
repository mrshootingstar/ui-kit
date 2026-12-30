import { type Ref } from 'react';
import type { AnnouncementPort } from '../ports';
/**
 * A callback ref for a control React Aria may announce by reference (its pending state). When the control
 * unmounts, its announcements are dropped, so none is left naming an id that is gone (#189). Forwards the
 * node to `ref`.
 */
export declare function useForgetAnnouncements<T extends Element>(announcements: AnnouncementPort, ref?: Ref<T>): (node: T | null) => void;
