import type { SnackbarMessage } from './state';
export type Snackbars = {
    /** Shows a message, replacing the one on screen. */
    show: (message: SnackbarMessage) => void;
    close: () => void;
};
export declare const SnackbarContext: import("react").Context<Snackbars | null>;
