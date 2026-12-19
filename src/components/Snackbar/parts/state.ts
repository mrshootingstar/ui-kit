/**
 * The snackbar's rules as pure functions of state and time (`now`, in milliseconds from any
 * origin). No clock, timer or DOM here: the view passes the time in and schedules the expiry.
 */

export const snackbarDuration = { min: 4000, default: 6000, max: 10_000 } as const;

export type SnackbarMessage = {
  /** Your own id for the message, reported to the host's `onClose`. */
  id?: string;
  /** The supporting text, one or two short lines. */
  label: string;
  /** At most one action; pressing it also closes the snackbar. */
  action?: { label: string; onPress: () => void };
  /** How long it shows, kept within 4 to 10 seconds; `null` keeps it until it is closed. */
  durationMs?: number | null;
};

export type Shown = SnackbarMessage & { key: number };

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

export const initialSnackbarState: SnackbarState = {
  shown: null,
  remainingMs: null,
  runningSince: null,
  holds: { hover: false, focus: false },
  lastKey: 0,
};

/** Edge validation: `null` stays persistent; a missing or non-finite time takes the default; the rest is clamped. */
export function clampDuration(ms: number | null | undefined): number | null {
  if (ms === null) return null;
  if (ms === undefined || !Number.isFinite(ms)) return snackbarDuration.default;
  return Math.min(snackbarDuration.max, Math.max(snackbarDuration.min, ms));
}

const isHeld = (state: SnackbarState) => state.holds.hover || state.holds.focus;
const canRun = (state: SnackbarState) => state.shown !== null && state.remainingMs !== null && !isHeld(state);

/** Banks the time spent since the run started and stops the run. */
function pause(state: SnackbarState, now: number): SnackbarState {
  if (state.runningSince === null || state.remainingMs === null) return state;
  return { ...state, remainingMs: Math.max(0, state.remainingMs - (now - state.runningSince)), runningSince: null };
}

/** Starts a run if nothing holds it. */
function resume(state: SnackbarState, now: number): SnackbarState {
  return state.runningSince === null && canRun(state) ? { ...state, runningSince: now } : state;
}

/** Shows a message, replacing the one on screen with its own full time. */
export function show(state: SnackbarState, message: SnackbarMessage, now: number): SnackbarState {
  const key = state.lastKey + 1;
  return resume({ ...state, shown: { ...message, key }, remainingMs: clampDuration(message.durationMs), runningSince: null, lastKey: key }, now);
}

/** Sets or clears one hold; the time pauses while any hold is on. */
export function setHold(state: SnackbarState, hold: Hold, isOn: boolean, now: number): SnackbarState {
  if (state.holds[hold] === isOn) return state;
  const paused = pause(state, now);
  return resume({ ...paused, holds: { ...paused.holds, [hold]: isOn } }, now);
}

/** After a change on screen: a focus hold whose focus is no longer inside is released. */
export function releaseLostFocus(state: SnackbarState, isFocusInside: boolean, now: number): SnackbarState {
  return state.holds.focus && !isFocusInside ? setHold(state, 'focus', false, now) : state;
}

export function close(state: SnackbarState): SnackbarState {
  return { ...initialSnackbarState, lastKey: state.lastKey };
}

/** Milliseconds until the shown snackbar times out, or `null` while it is not running. */
export function msUntilExpiry(state: SnackbarState, now: number): number | null {
  if (state.runningSince === null || state.remainingMs === null) return null;
  return Math.max(0, state.remainingMs - (now - state.runningSince));
}
