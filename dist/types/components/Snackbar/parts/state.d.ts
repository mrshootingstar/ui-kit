/**
 * The snackbar's rules as pure functions of state and time (`now`, in milliseconds from any
 * origin). No clock, timer or DOM here: the view passes the time in and schedules the expiry.
 */
export declare const snackbarDuration: {
    readonly min: 4000;
    readonly default: 6000;
    readonly max: 10000;
};
export type SnackbarMessage = {
    /** Your own id for the message, reported to the host's `onClose`. */
    id?: string;
    /** The supporting text, one or two short lines. */
    label: string;
    /** At most one action; pressing it also closes the snackbar. */
    action?: {
        label: string;
        onPress: () => void;
    };
    /** How long it shows, kept within 4 to 10 seconds; `null` keeps it until it is closed. */
    durationMs?: number | null;
};
export type Shown = SnackbarMessage & {
    key: number;
};
/**
 * Why a shown snackbar went away: its Close button or Escape (`close`), its action (`action`), its
 * time ran out (`timeout`), a newer message took its place (`replace`), or the app's own
 * `useSnackbar().close()` (`app`).
 */
export type SnackbarCloseReason = 'close' | 'action' | 'timeout' | 'replace' | 'app';
/** What holds the time: a pointer over the snackbar or focus inside it. */
export type Hold = 'hover' | 'focus';
export type SnackbarState = {
    shown: Shown | null;
    /** Time left while not running; `null` for a snackbar that stays until closed. */
    remainingMs: number | null;
    /** When the current run started; `null` while held, persistent or closed. */
    runningSince: number | null;
    holds: Readonly<Record<Hold, boolean>>;
    lastKey: number;
};
export declare const initialSnackbarState: SnackbarState;
/** Edge validation: `null` stays persistent; a missing or non-finite time takes the default; the rest is clamped. */
export declare function clampDuration(ms: number | null | undefined): number | null;
/** Shows a message, replacing the one on screen with its own full time. */
export declare function show(state: SnackbarState, message: SnackbarMessage, now: number): SnackbarState;
/** Sets or clears one hold; the time pauses while any hold is on. */
export declare function setHold(state: SnackbarState, hold: Hold, isOn: boolean, now: number): SnackbarState;
/** After a change on screen: a focus hold whose focus is no longer inside is released. */
export declare function releaseLostFocus(state: SnackbarState, isFocusInside: boolean, now: number): SnackbarState;
export declare function close(state: SnackbarState): SnackbarState;
/** Milliseconds until the shown snackbar times out, or `null` while it is not running. */
export declare function msUntilExpiry(state: SnackbarState, now: number): number | null;
