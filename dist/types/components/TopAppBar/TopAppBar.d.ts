import type { ReactNode, Ref } from 'react';
export type TopAppBarProps = {
    /** The screen's title, as its heading. */
    title: ReactNode;
    headingLevel?: 1 | 2;
    /** One navigation action before the title, such as a back or menu IconButton. */
    leading?: ReactNode;
    /** Actions after the title, such as IconButtons or a Menu. */
    actions?: ReactNode;
    /**
     * The title wraps onto more lines and the bar grows with it, instead of ending in an ellipsis; for large text
     * on a phone. A bar under 20rem wide gives the title its own row under the navigation and actions.
     */
    titleWrap?: boolean;
    className?: string;
    ref?: Ref<HTMLElement>;
};
/** The bar at the top of a screen: an optional navigation action, the title and the screen's actions. */
export declare function TopAppBar({ title, headingLevel, leading, actions, titleWrap, className, ref }: TopAppBarProps): import("react").JSX.Element;
