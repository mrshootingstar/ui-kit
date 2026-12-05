import { type ReactNode } from 'react';
import type { Clock, FocusPort, Scheduler } from '../../../ports';
export type SnackbarHostViewProps = {
    children: ReactNode;
    closeLabel: string;
    className?: string;
    clock: Clock;
    scheduler: Scheduler;
    focus: FocusPort;
};
/** The snackbar host with its platform ports injected. The public `SnackbarHost` passes the browser ones. */
export declare function SnackbarHostView({ children, closeLabel, className, clock, scheduler, focus }: SnackbarHostViewProps): import("react").JSX.Element;
