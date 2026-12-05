import type { ReactNode, Ref } from 'react';
export type BottomAppBarProps = {
    /** Names the toolbar for assistive technology. */
    label: string;
    /** The screen's actions, usually IconButtons. */
    children: ReactNode;
    /** The screen's one primary action, at the far end, such as a filled Button. */
    primary?: ReactNode;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/** A toolbar at the bottom of a screen: its actions, and an optional primary action at the end. Arrow keys move between them. */
export declare function BottomAppBar({ label, children, primary, className, ref }: BottomAppBarProps): import("react").JSX.Element;
