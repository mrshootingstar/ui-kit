import { type ReactNode } from 'react';
import type { Clock, FocusPort, Scheduler } from '../../../ports';
import { type SnackbarCloseReason } from './state';
export type SnackbarHostViewProps = {
    children: ReactNode;
    closeLabel: string;
    className?: string;
    clock: Clock;
    scheduler: Scheduler;
    focus: FocusPort;
    onClose?: (id: string | undefined, reason: SnackbarCloseReason) => void;
};
/** The snackbar host with its platform ports injected. The public `SnackbarHost` passes the browser ones. */
export declare function SnackbarHostView({ children, closeLabel, className, clock, scheduler, focus, onClose }: SnackbarHostViewProps): import("react").JSX.Element;
