import type { ReactNode, Ref } from 'react';
import { cx } from '../../internal';

export type ListFigureProps = {
  /** Short text for a row's leading slot: a time, a date or a short name. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
};

/** A row's leading figure in the display face, with tabular figures so times line up. */
export function ListFigure({ children, className, ref }: ListFigureProps) {
  return (
    <span ref={ref} className={cx('kit-list-figure', className)}>
      {children}
    </span>
  );
}
