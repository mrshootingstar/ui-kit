import type { ReactNode } from 'react';
export type TooltipPlacement = 'top' | 'bottom' | 'start' | 'end';
export type TooltipProps = {
    /** A short description of the control. It never holds the control's only name or anything interactive. */
    label: ReactNode;
    /** The control it describes: a kit Button, IconButton or another React Aria focusable element. */
    children: ReactNode;
    placement?: TooltipPlacement;
    /** Milliseconds of hover before it shows; keyboard focus shows it at once. */
    delay?: number;
    className?: string;
};
/** A plain tooltip shown on hover and keyboard focus, hidden with Escape. */
export declare function Tooltip({ label, children, placement, delay, className }: TooltipProps): import("react").JSX.Element;
