import { useId, type ReactNode, type Ref } from 'react';
import {
  Dialog as AriaDialog,
  DialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
} from 'react-aria-components';
import { cx, useMeasuredThemeBoundary } from '../../internal';
import { browserThemeContainer } from '../../adapters';

export type DialogProps = {
  title: ReactNode;
  /** Controlled open state; inside `Dialog.Trigger` the trigger controls it. */
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /** Whether a press outside closes it; by default yes for `dialog`, no for `alertdialog`. */
  isDismissable?: boolean;
  isKeyboardDismissDisabled?: boolean;
  /** The dialog's buttons, at its end. A kit `Button` with `slot="close"` closes the dialog. */
  actions: ReactNode;
  /** `alertdialog` for an urgent confirmation; it is not dismissed by a press outside. */
  role?: 'dialog' | 'alertdialog';
  /**
   * The dialog's message, under its title, tied to it with `aria-describedby` so it is read when the
   * dialog opens. An `alertdialog` should have one. Keep it short; longer content goes in `children`.
   */
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * A modal task or confirmation. Focus moves in, stays inside while it is open and returns to
 * the trigger; Escape closes it unless `isKeyboardDismissDisabled`. Open it with `isOpen` and
 * `onOpenChange`, or place it in a `Dialog.Trigger` after the button that opens it.
 */
function DialogRoot({ title, actions, role = 'dialog', description, children, className, isDismissable, ref, ...rest }: DialogProps) {
  // A hidden anchor where the dialog is placed finds its theme boundary; the overlay portals there.
  const [anchorRef, boundary, isMeasured] = useMeasuredThemeBoundary<HTMLSpanElement>(browserThemeContainer);
  const descriptionId = useId();
  const hasDescription = description !== undefined && description !== null;
  return (
    <>
      <span ref={anchorRef} className="kit-dialog__anchor" hidden />
      {isMeasured && (
      <ModalOverlay
        {...rest}
        ref={ref}
        isDismissable={isDismissable ?? role === 'dialog'}
        className="kit-dialog__scrim"
        UNSTABLE_portalContainer={boundary}
      >
        <Modal className={cx('kit-dialog', className)}>
          <AriaDialog
            role={role}
            className="kit-dialog__surface"
            aria-describedby={hasDescription ? descriptionId : undefined}
          >
            <Heading slot="title" className="kit-dialog__title">
              {title}
            </Heading>
            {hasDescription && (
              <div id={descriptionId} className="kit-dialog__description">
                {description}
              </div>
            )}
            {children !== undefined && <div className="kit-dialog__content">{children}</div>}
            <div className="kit-dialog__actions">{actions}</div>
          </AriaDialog>
        </Modal>
      </ModalOverlay>
      )}
    </>
  );
}

export type DialogTriggerProps = {
  /** The button that opens the dialog, then the `Dialog`. */
  children: ReactNode;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
};

/** Pairs a button with the dialog it opens; focus returns to the button on close. */
function Trigger(props: DialogTriggerProps) {
  return <DialogTrigger {...props} />;
}

export const Dialog = /*#__PURE__*/ Object.assign(DialogRoot, { Trigger });
