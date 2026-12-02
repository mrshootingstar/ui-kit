import type { ReactNode, Ref } from 'react';
export type LargeTopAppBarProps = {
    /** The screen's title, as its heading, large in the band below the bar row. */
    title: ReactNode;
    headingLevel?: 1 | 2;
    /** One navigation action before the title, such as a back or menu IconButton. */
    leading?: ReactNode;
    /** Actions at the bar row's end, such as IconButtons or a Menu. */
    actions?: ReactNode;
    className?: string;
    ref?: Ref<HTMLElement>;
};
/**
 * The bar at the top of a main screen with a large title in a band below the bar row. It sticks to
 * the top of its scrolling ancestor; as the content scrolls, the band slides under the row, and once
 * it is gone the row shows the title at the small size.
 */
export declare function LargeTopAppBar({ title, headingLevel, leading, actions, className, ref }: LargeTopAppBarProps): import("react").JSX.Element;
