import { type ReactNode, type Ref } from 'react';
export type ToolbarOrientation = 'horizontal' | 'vertical';
export type ToolbarProps = {
    /** Names the group of tools for assistive technology (`aria-label`). */
    label: string;
    /** `horizontal` (the default): a row that wraps; `vertical`: a column. Sets which arrow keys move. */
    orientation?: ToolbarOrientation;
    id?: string;
    /** The tools: kit `IconButton`, `Button` (also its link form), `ConnectedButtonGroup`, and `Toolbar.Separator`. */
    children: ReactNode;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/**
 * A labelled group of tools that is one tab stop: Tab enters it once (at the last tool used),
 * arrow keys move between every tool inside, nested groups included, and Tab leaves it.
 */
declare function ToolbarRoot({ label, orientation, children, className, ...rest }: ToolbarProps): import("react").JSX.Element;
export type ToolbarSeparatorProps = {
    className?: string;
    ref?: Ref<HTMLElement>;
};
/** A thin rule between groups of tools, across the toolbar's direction. */
declare function ToolbarSeparator({ className, ref }: ToolbarSeparatorProps): import("react").JSX.Element;
export declare const Toolbar: typeof ToolbarRoot & {
    Separator: typeof ToolbarSeparator;
};
export {};
