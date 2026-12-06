import { type Ref } from 'react';
import type { ThemeContainerPort } from '../ports';
/**
 * A callback ref for an overlay's anchor, plus the nearest theme boundary around it, so the
 * overlay can portal there and keep the scoped tokens. Forwards the node to `ref`.
 */
export declare function useThemeBoundary<T extends Element>(themeContainer: ThemeContainerPort, ref?: Ref<T>): readonly [(node: T | null) => void, Element | undefined];
