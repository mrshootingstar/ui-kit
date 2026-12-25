import type { ReactNode, Ref } from 'react';
export type CalloutStatus = 'neutral' | 'success' | 'warning' | 'error';
export type CalloutProps = {
    /** The tone. Its words carry the meaning, never its colour alone. */
    status?: CalloutStatus;
    title?: ReactNode;
    /**
     * Decorative. Left out, a `low` callout shows its status glyph (info, check, warning or error); pass `null` for
     * none. A `high` callout shows only the icon you pass.
     */
    icon?: ReactNode;
    children?: ReactNode;
    /** One action beside the message, such as a text or tonal Button. */
    action?: ReactNode;
    /**
     * Announces the message when it appears: `polite` (a status) or `assertive` (an alert, for
     * errors that block the task). Left out, the callout is static content.
     */
    announce?: 'polite' | 'assertive';
    /**
     * `high` (the default) fills the status container; `low` is a pale wash of the status colour with on-surface words
     * and a start-edge bar in the status colour, for a message that must not be the loudest thing on the page.
     */
    emphasis?: 'high' | 'low';
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/** An inline message on a tonal container: a note, a result, a warning or an error. */
export declare function Callout({ status, title, icon, children, action, announce, emphasis, className, ref }: CalloutProps): import("react").JSX.Element;
