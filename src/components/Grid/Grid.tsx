import type { CSSProperties, ReactNode, Ref } from 'react';
import { cx } from '../../internal';

export type GridSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type GridProps = {
  /** The items, as `Grid.Item` elements, in reading order. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * The 12-column page grid. Items align to shared column edges from 760px of container width
 * up; below that, and under any `[data-comfort]` ancestor, every item takes the full width in
 * DOM order.
 */
function GridRoot({ children, className, ref }: GridProps) {
  return (
    <div ref={ref} className={cx('kit-grid', className)}>
      <div className="kit-grid__track">{children}</div>
    </div>
  );
}

export type GridItemProps = {
  /** Columns the item spans on a wide grid; 12 (the full width) by default. */
  span?: GridSpan;
  children?: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

function GridItem({ span = 12, children, className, ref }: GridItemProps) {
  return (
    <div ref={ref} className={cx('kit-grid__item', className)} data-span={span} style={{ '--_kit-grid-span': span } as CSSProperties}>
      {children}
    </div>
  );
}

export const Grid = /*#__PURE__*/ Object.assign(GridRoot, { Item: GridItem });
