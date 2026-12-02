import { type ReactNode } from 'react';
import { type Snackbars } from './parts/context';
export { snackbarDuration, type SnackbarMessage } from './parts/state';
/** Shows and closes the host's snackbar. Call it below a `SnackbarHost`. */
export declare function useSnackbar(): Snackbars;
export type SnackbarHostProps = {
    children: ReactNode;
    /** The close button's text, for a snackbar that stays until closed. Translate it. */
    closeLabel?: string;
    className?: string;
};
/**
 * The one place snackbars show, one at a time. Its text sits in a polite status region, so it
 * is announced once and never takes focus. It closes on its action, on Escape while focused, or
 * when its time runs out; the time pauses while it is hovered or focused. Focus that was inside
 * goes back to where it came from.
 */
export declare function SnackbarHost({ closeLabel, ...rest }: SnackbarHostProps): import("react").JSX.Element;
