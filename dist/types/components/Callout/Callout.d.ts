import type { ReactNode, Ref } from 'react';
export type CalloutStatus = 'neutral' | 'success' | 'warning' | 'error';
export type CalloutProps = {
    /** The tone. Its words carry the meaning, never its colour alone. */
    status?: CalloutStatus;
    title?: ReactNode;
    icon?: ReactNode;
    children?: ReactNode;
    /** One action beside the message, such as a text or tonal Button. */
    action?: ReactNode;
    /**
     * Announces the message when it appears: `polite` (a status) or `assertive` (an alert, for
     * errors that block the task). Left out, the callout is static content.
     */
    announce?: 'polite' | 'assertive';
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/** An inline message on a tonal container: a note, a result, a warning or an error. */
export declare function Callout({ status, title, icon, children, action, announce, className, ref }: CalloutProps): import("react").JSX.Element;
