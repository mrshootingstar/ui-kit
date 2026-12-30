import type { ReactNode, Ref } from 'react';
export type ListFigureProps = {
    /** Short text for a row's leading slot: a time, a date or a short name. */
    children: ReactNode;
    className?: string;
    ref?: Ref<HTMLSpanElement>;
};
/** A row's leading figure in the display face, with tabular figures so times line up. */
export declare function ListFigure({ children, className, ref }: ListFigureProps): import("react").JSX.Element;
