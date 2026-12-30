import type { ThemeContainerPort } from '../ports';
/**
 * A callback ref for an overlay's anchor, the nearest theme boundary around it, and whether the
 * anchor has been measured yet. An overlay that may mount already open renders only once measured,
 * so it portals straight to the boundary; a first portal to the body would leave the app hidden
 * from assistive technology.
 */
export declare function useMeasuredThemeBoundary<T extends Element>(themeContainer: ThemeContainerPort): readonly [(node: T | null) => void, Element | undefined, boolean];
