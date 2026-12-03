import { createContext, useContext, type CSSProperties, type ReactNode, type Ref } from 'react';
import { cx } from '../../internal';

export type GridSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
/** Columns an item spans on a medium grid (8 columns). */
export type GridMediumSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
/** Columns an item spans on a compact grid (4 columns). */
export type GridCompactSpan = 1 | 2 | 3 | 4;
/** The element the grid renders: a plain group, or a list whose items are list items. */
export type GridElement = 'div' | 'ul' | 'ol';

export type GridProps = {
  /** The items, as `Grid.Item` elements, in reading order. */
  children: ReactNode;
  /** `ul` or `ol` makes the grid a list for assistive technology and each `Grid.Item` a list item; `div` by default. */
  as?: GridElement;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const InList = createContext(false);

/**
 * The page grid: 4 columns on a compact container, 8 from 552px (a medium window less its margins) and 12 from
 * 760px (an expanded one). Each item spans the full width at every step unless told otherwise. Under any
 * `[data-comfort]` ancestor every item takes the full width in DOM order.
 */
function GridRoot({ children, as: Track = 'div', className, ref }: GridProps) {
  const list = Track !== 'div';
  return (
    <div ref={ref} className={cx('kit-grid', className)}>
      {/* Safari drops list semantics from an unstyled list unless the role is explicit. */}
      <Track className="kit-grid__track" role={list ? 'list' : undefined}>
        <InList.Provider value={list}>{children}</InList.Provider>
      </Track>
    </div>
  );
}

export type GridItemProps = {
  /** Columns the item spans on a wide grid (12 columns); 12, the full width, by default. */
  span?: GridSpan;
  /** Columns the item spans on a medium grid (8 columns); 8, the full width, by default. */
  spanMedium?: GridMediumSpan;
  /** Columns the item spans on a compact grid (4 columns); 4, the full width, by default. */
  spanCompact?: GridCompactSpan;
  children?: ReactNode;
  className?: string;
  /** The item's box; in a list grid, the box inside its list item. */
  ref?: Ref<HTMLDivElement>;
};

function GridItem({ span = 12, spanMedium = 8, spanCompact = 4, children, className, ref }: GridItemProps) {
  const list = useContext(InList);
  const style = { '--_kit-grid-span': span, '--_kit-grid-span-medium': spanMedium, '--_kit-grid-span-compact': spanCompact } as CSSProperties;
  const classes = cx('kit-grid__item', className);
  if (list) {
    return (
      <li className={classes} data-span={span} data-span-medium={spanMedium} data-span-compact={spanCompact} style={style}>
        <div ref={ref} className="kit-grid__content">
          {children}
        </div>
      </li>
    );
  }
  return (
    <div ref={ref} className={classes} data-span={span} data-span-medium={spanMedium} data-span-compact={spanCompact} style={style}>
      {children}
    </div>
  );
}

export const Grid = /*#__PURE__*/ Object.assign(GridRoot, { Item: GridItem });
