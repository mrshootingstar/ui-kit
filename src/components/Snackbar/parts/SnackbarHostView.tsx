import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../../internal';
import type { Clock, FocusPort, Scheduler } from '../../../ports';
import { Button } from '../../Button';
import { SnackbarContext } from './context';
import {
  close,
  initialSnackbarState,
  msUntilExpiry,
  releaseLostFocus,
  setHold,
  show,
  type Hold,
  type SnackbarCloseReason,
  type SnackbarMessage,
} from './state';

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
export function SnackbarHostView({ children, closeLabel, className, clock, scheduler, focus, onClose }: SnackbarHostViewProps) {
  const [state, setState] = useState(initialSnackbarState);
  const root = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  // The message on screen as of the last show or close, so each one is reported once, with its reason.
  const onScreen = useRef<SnackbarMessage | null>(null);
  const latestOnClose = useRef(onClose);
  useLayoutEffect(() => {
    latestOnClose.current = onClose;
  });
  const report = useCallback((reason: SnackbarCloseReason, next: SnackbarMessage | null) => {
    const gone = onScreen.current;
    onScreen.current = next;
    if (gone) latestOnClose.current?.(gone.id, reason);
  }, []);

  const dismiss = useCallback(
    (reason: SnackbarCloseReason) => {
      if (focus.isWithin(root.current)) focus.moveTo(returnFocus.current);
      returnFocus.current = null;
      setState(close);
      report(reason, null);
    },
    [focus, report],
  );

  const showMessage = useCallback(
    (message: SnackbarMessage) => {
      setState((current) => show(current, message, clock.now()));
      report('replace', message);
    },
    [clock, report],
  );
  const hold = (reason: Hold, isOn: boolean) => setState((current) => setHold(current, reason, isOn, clock.now()));

  // A replacement can remove the control that held focus (a message without an action). Then
  // focus goes back to where it came from and the focus hold is released, so the time runs again.
  const focusHeld = state.holds.focus;
  const shownKey = state.shown?.key;
  useEffect(() => {
    if (!focusHeld || focus.isWithin(root.current)) return;
    focus.moveTo(returnFocus.current);
    returnFocus.current = null;
    setState((current) => releaseLostFocus(current, false, clock.now()));
  }, [shownKey, focusHeld, focus, clock]);

  useEffect(() => {
    const ms = msUntilExpiry(state, clock.now());
    return ms === null ? undefined : scheduler.after(ms, () => dismiss('timeout'));
  }, [state, clock, scheduler, dismiss]);

  const snackbars = useMemo(() => ({ show: showMessage, close: () => dismiss('app') }), [showMessage, dismiss]);
  const { shown } = state;

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const from = focus.enteredFrom(event.currentTarget, event.relatedTarget);
    if (from) returnFocus.current = from;
    hold('focus', true);
  };
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (focus.leaves(event.currentTarget, event.relatedTarget)) hold('focus', false);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || !shown) return;
    event.preventDefault();
    event.stopPropagation();
    dismiss('close');
  };

  return (
    <SnackbarContext.Provider value={snackbars}>
      {children}
      {/* A top layer for React Aria: a modal open behind it never hides it from assistive tech. */}
      <div
        ref={root}
        className={cx('kit-snackbar', className)}
        data-react-aria-top-layer="true"
        data-open={shown ? true : undefined}
        onPointerEnter={() => hold('hover', true)}
        onPointerLeave={() => hold('hover', false)}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
      >
        <div role="status" className="kit-snackbar__text">
          {shown?.label}
        </div>
        {/* One stable action element: a replacement relabels it, so focus on it survives. */}
        {shown?.action && (
          <Button
            variant="text"
            className="kit-snackbar__action"
            onPress={() => {
              // Closed first, so a message the action shows (such as "Restored" after Undo) stays.
              dismiss('action');
              shown.action?.onPress();
            }}
          >
            {shown.action.label}
          </Button>
        )}
        {shown && state.remainingMs === null && (
          <Button variant="text" className="kit-snackbar__close" onPress={() => dismiss('close')}>
            {closeLabel}
          </Button>
        )}
      </div>
    </SnackbarContext.Provider>
  );
}
