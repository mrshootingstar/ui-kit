import type { Ref } from 'react';
import { Separator } from 'react-aria-components';
import { cx } from '../../internal';

export type DividerProps = {
  orientation?: 'horizontal' | 'vertical';
  /** Indents both ends by the inset token, as between list rows. */
  inset?: boolean;
  className?: string;
  ref?: Ref<HTMLElement>;
};

/** A thin rule that parts groups of content: horizontal in a column, vertical in a row. */
export function Divider({ orientation = 'horizontal', inset = false, className, ref }: DividerProps) {
  return (
    <Separator
      ref={ref}
      orientation={orientation}
      className={cx('kit-divider', className)}
      data-orientation={orientation}
      data-inset={inset || undefined}
    />
  );
}
