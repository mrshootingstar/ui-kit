import type { ReactNode, Ref } from 'react';
import { Dialog as AriaDialog, DialogTrigger, Heading, Modal, ModalOverlay } from 'react-aria-components';
import { cx, useMeasuredThemeBoundary } from '../../internal';
import { browserThemeContainer } from '../../adapters';

/**
 * `default`: a bottom sheet that leaves the screen visible above it on a narrow window. `full`: the whole narrow window.
 * `viewport`: a reading modal over the whole window less its margins at every width (the whole window when narrow).
 */
export type SheetSize = 'default' | 'full' | 'viewport';

export type SheetProps = {
  title: ReactNode;
  /**
   * `full` fills a narrow window from top to bottom; a wider window gets the full-height side sheet. `viewport` covers
   * the window less `--kit-comp-sheet-viewport-margin` on every side at any width, for reading a page or a document.
   */
  size?: SheetSize;
  /** A block pinned under the title that stays while the body scrolls, such as a search field or a row of actions. */
  pinned?: ReactNode;
  /** One action at the header's end, such as a close `IconButton` with `slot="close"`. */
  closeAction?: ReactNode;
  /** Actions in the header row between the title and `closeAction`, such as zoom out, zoom in and fit width. */
  headerActions?: ReactNode;
  /** The action row pinned below the scrolling body. Its last action sits at the far end, for the primary one. */
  actions?: ReactNode;
  /** Controlled open state; inside `Sheet.Trigger` the trigger controls it. */
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /** Whether a press on the scrim closes it; yes by default. */
  isDismissable?: boolean;
  isKeyboardDismissDisabled?: boolean;
  /** The scrolling body, such as form fields. */
  children?: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * A modal sheet: a bottom sheet on a narrow window and a side sheet at the inline end on a wider
 * one. Focus moves in, stays inside and returns to the trigger; Escape closes it unless
 * `isKeyboardDismissDisabled`. Open it with `isOpen` and `onOpenChange`, or place it in a
 * `Sheet.Trigger` after the button that opens it.
 */
function SheetRoot({ title, size = 'default', pinned, closeAction, headerActions, actions, children, className, isDismissable = true, ref, ...rest }: SheetProps) {
  // A hidden anchor where the sheet is placed finds its theme boundary; the overlay portals there.
  const [anchorRef, boundary, isMeasured] = useMeasuredThemeBoundary<HTMLSpanElement>(browserThemeContainer);
  return (
    <>
      <span ref={anchorRef} className="kit-sheet__anchor" hidden />
      {isMeasured && (
        <ModalOverlay {...rest} ref={ref} isDismissable={isDismissable} className="kit-sheet__scrim" UNSTABLE_portalContainer={boundary}>
          <Modal className={cx('kit-sheet', className)} data-size={size === 'default' ? undefined : size}>
            <AriaDialog className="kit-sheet__surface">
              <div className="kit-sheet__header">
                <Heading slot="title" className="kit-sheet__title">
                  {title}
                </Heading>
                {headerActions !== undefined && <div className="kit-sheet__header-actions">{headerActions}</div>}
                {closeAction !== undefined && <div className="kit-sheet__close">{closeAction}</div>}
              </div>
              {pinned !== undefined && <div className="kit-sheet__pinned">{pinned}</div>}
              {/* A viewport sheet's body is often one tall picture with nothing focusable, so the body itself is a tab stop for scrolling by keyboard. */}
              <div className="kit-sheet__content" tabIndex={size === 'viewport' ? 0 : undefined}>
                {children}
              </div>
              {actions !== undefined && <div className="kit-sheet__actions">{actions}</div>}
            </AriaDialog>
          </Modal>
        </ModalOverlay>
      )}
    </>
  );
}

export type SheetTriggerProps = {
  /** The button that opens the sheet, then the `Sheet`. */
  children: ReactNode;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
};

/** Pairs a button with the sheet it opens; focus returns to the button on close. */
function Trigger(props: SheetTriggerProps) {
  return <DialogTrigger {...props} />;
}

export const Sheet = /*#__PURE__*/ Object.assign(SheetRoot, { Trigger });
