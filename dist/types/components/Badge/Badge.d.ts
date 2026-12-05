import type { ReactNode, Ref } from 'react';
/** The status tones, and `tertiary`: the scheme's accent role for a mark that is not a status. */
export type BadgeStatus = 'neutral' | 'success' | 'warning' | 'error' | 'tertiary';
export type BadgeProps = {
    /** The badge text: a count or a short status. Its words carry the meaning, never its colour alone. */
    label: string;
    status?: BadgeStatus;
    icon?: ReactNode;
    className?: string;
    ref?: Ref<HTMLSpanElement>;
};
/** A non-interactive count or status. */
export declare function Badge({ label, status, icon, className, ref }: BadgeProps): import("react").JSX.Element;
