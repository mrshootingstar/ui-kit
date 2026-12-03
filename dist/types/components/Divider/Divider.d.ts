import type { Ref } from 'react';
export type DividerProps = {
    orientation?: 'horizontal' | 'vertical';
    /** Indents both ends by the inset token, as between list rows. */
    inset?: boolean;
    className?: string;
    ref?: Ref<HTMLElement>;
};
/** A thin rule that parts groups of content: horizontal in a column, vertical in a row. */
export declare function Divider({ orientation, inset, className, ref }: DividerProps): import("react").JSX.Element;
