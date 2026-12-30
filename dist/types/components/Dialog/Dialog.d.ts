import { type ReactNode, type Ref } from 'react';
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
declare function DialogRoot({ title, actions, role, description, children, className, isDismissable, ref, ...rest }: DialogProps): import("react").JSX.Element;
export type DialogTriggerProps = {
    /** The button that opens the dialog, then the `Dialog`. */
    children: ReactNode;
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
};
/** Pairs a button with the dialog it opens; focus returns to the button on close. */
declare function Trigger(props: DialogTriggerProps): import("react").JSX.Element;
export declare const Dialog: typeof DialogRoot & {
    Trigger: typeof Trigger;
};
export {};
