import type { ComponentPropsWithRef, ReactNode, Ref } from 'react';
import { GridList, GridListHeader, GridListItem, GridListSection } from 'react-aria-components';
import { cx } from '../../internal';

export type TileGridProps = {
  /** Names the grid, such as "Items". */
  label: string;
  /** `TileGrid.Tile` elements, or `TileGrid.Section` elements that hold them. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

export type TileGridTileProps = {
  /** The tile's id, unique across the grid. */
  id: string;
  /**
   * The tile's accessible name, carrying its state, such as "41: done" or "Item 41: done". It must
   * contain the visible text (`children`), best at the start, so speech users can say what they see.
   */
  label: string;
  /** The short visible text, usually a number. */
  children: ReactNode;
  /** A small state icon at the top end; decorative, so put the state in `label` too. */
  icon?: ReactNode;
  /** Marks the item the reader is on: a filled tile with a solid outline, and `aria-current`. */
  current?: boolean;
  /** Marks the item to work on next: a dashed primary outline. Say "next" in `label` too. */
  next?: boolean;
  /** Opens the item on a press or Enter. */
  onPress?: () => void;
  /** Opens the item as a link instead. */
  href?: string;
  /** A decorative strip along the bottom edge, such as a small meter; hidden from assistive technology. */
  strip?: ReactNode;
  className?: string;
};

export type TileGridSectionProps = {
  id?: string;
  /** The title row above the section's tiles, which also names the group. */
  title: ReactNode;
  /** The section's `TileGrid.Tile` elements. */
  children: ReactNode;
  className?: string;
};

const renderCurrent = (props: ComponentPropsWithRef<'div'>) => <div {...props} aria-current="true" />;

/**
 * A navigable overview of many small square tiles, optionally in titled sections. Arrow keys move
 * across the whole grid in one order, sections included; Enter or a press opens a tile. The grid
 * fills its container with as many columns as fit.
 */
function TileGridRoot({ label, children, className, ref }: TileGridProps) {
  return (
    <GridList ref={ref} aria-label={label} layout="grid" className={cx('kit-tile-grid', className)}>
      {children}
    </GridList>
  );
}

function Tile({ id, label, children, icon, current = false, next = false, onPress, href, strip, className }: TileGridTileProps) {
  return (
    <GridListItem
      id={id}
      textValue={label}
      onAction={onPress}
      href={href}
      render={current ? renderCurrent : undefined}
      className={cx('kit-tile-grid__tile', className)}
      data-current={current || undefined}
      data-next={next || undefined}
    >
      {icon !== undefined && (
        <span className="kit-tile-grid__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="kit-tile-grid__label">{children}</span>
      {strip !== undefined && (
        <span className="kit-tile-grid__strip" aria-hidden="true">
          {strip}
        </span>
      )}
    </GridListItem>
  );
}

function Section({ title, children, className, ...rest }: TileGridSectionProps) {
  return (
    <GridListSection {...rest} className={cx('kit-tile-grid__section', className)}>
      <GridListHeader className="kit-tile-grid__title">{title}</GridListHeader>
      {children}
    </GridListSection>
  );
}

export const TileGrid = /*#__PURE__*/ Object.assign(TileGridRoot, { Tile, Section });
