import { useContext, type ReactNode } from 'react';
import { browserClock, browserFocus, browserScheduler } from '../../adapters';
import { SnackbarContext, type Snackbars } from './parts/context';
import { SnackbarHostView } from './parts/SnackbarHostView';
import type { SnackbarCloseReason } from './parts/state';

export { snackbarDuration, type SnackbarMessage } from './parts/state';
export type { SnackbarCloseReason } from './parts/state';

/** Shows and closes the host's snackbar. Call it below a `SnackbarHost`. */
export function useSnackbar(): Snackbars {
  const snackbars = useContext(SnackbarContext);
  if (!snackbars) throw new Error('useSnackbar needs a SnackbarHost above it.');
  return snackbars;
}

export type SnackbarHostProps = {
  children: ReactNode;
  /** The close button's text, for a snackbar that stays until closed. Translate it. */
  closeLabel?: string;
  /**
   * Called once when a shown snackbar goes away, with the message's `id` (if it had one) and why:
   * `close` (its Close button or Escape), `action`, `timeout`, `replace` (a newer message took its
   * place) or `app` (`useSnackbar().close()`).
   */
  onClose?: (id: string | undefined, reason: SnackbarCloseReason) => void;
  className?: string;
};

/**
 * The one place snackbars show, one at a time. Its text sits in a polite status region, so it
 * is announced once and never takes focus. It closes on its action, on Escape while focused, or
 * when its time runs out; the time pauses while it is hovered or focused. Focus that was inside
 * goes back to where it came from.
 */
export function SnackbarHost({ closeLabel = 'Close', ...rest }: SnackbarHostProps) {
  return <SnackbarHostView {...rest} closeLabel={closeLabel} clock={browserClock} scheduler={browserScheduler} focus={browserFocus} />;
}
