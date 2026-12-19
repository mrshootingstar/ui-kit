import type { ReactNode, Ref } from 'react';
/** `default`: a bottom sheet that leaves the screen visible above it on a narrow window. `full`: the whole narrow window. */
export type SheetSize = 'default' | 'full';
export type SheetProps = {
    title: ReactNode;
    /** `full` fills a narrow window from top to bottom; a wider window always gets the full-height side sheet. */
    size?: SheetSize;
    /** A block pinned under the title that stays while the body scrolls, such as a search field or a row of actions. */
    pinned?: ReactNode;
    /** One action at the header's end, such as a close `IconButton` with `slot="close"`. */
    closeAction?: ReactNode;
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
declare function SheetRoot({ title, size, pinned, closeAction, actions, children, className, isDismissable, ref, ...rest }: SheetProps): import("react").JSX.Element;
export type SheetTriggerProps = {
    /** The button that opens the sheet, then the `Sheet`. */
    children: ReactNode;
    isOpen?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (isOpen: boolean) => void;
};
/** Pairs a button with the sheet it opens; focus returns to the button on close. */
declare function Trigger(props: SheetTriggerProps): import("react").JSX.Element;
export declare const Sheet: typeof SheetRoot & {
    Trigger: typeof Trigger;
};
export {};
