import { Children, createContext, isValidElement, useContext, useState, type ReactNode, type Ref } from 'react';
import { Checkbox as AriaCheckbox, GridList, GridListItem, type Selection } from 'react-aria-components';
import { iconPath, iconViewBox } from '../../icons';
import { cx } from '../../internal';

export type MediaGridSelectionMode = 'none' | 'multiple';

export type MediaGridProps = {
  /** Names the grid, such as "Library". */
  label: string;
  /** `MediaGrid.Item` elements, as direct children (an array is fine), so select-all keeps their reading order. */
  children: ReactNode;
  /** `multiple` adds a check box to each item; `none` (default) only opens items. */
  selectionMode?: MediaGridSelectionMode;
  /** The chosen ids, in the order they were chosen. */
  selectedKeys?: readonly string[];
  defaultSelectedKeys?: readonly string[];
  /** The chosen ids after a change, in the order they were chosen: a new one is always last. */
  onSelectionChange?: (keys: string[]) => void;
  /** Shows each chosen item's place in the selection order in its check box instead of a check. */
  showOrder?: boolean;
  /** Opens an item, such as its details; on a press or Enter. */
  onAction?: (id: string) => void;
  /** Ids that cannot be chosen; they can still be focused and opened, and show their `disabledReason`. */
  disabledKeys?: readonly string[];
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

export type MediaGridItemProps = {
  /** The item's id, unique in the grid. */
  id: string;
  /** The item's name for typing to find it, such as the file name. */
  label: string;
  /** The picture: the caller's `img`, or a video's poster `img`; it is cropped to fill a square. */
  thumb: ReactNode;
  /** The caption's first line, such as the file name. */
  name?: ReactNode;
  /** The caption's second line, such as the size. */
  detail?: ReactNode;
  /** `video` draws a video mark on the picture; say "video" in `name` or `detail` too. */
  kind?: 'image' | 'video';
  /** Why the item cannot be chosen, shown in place of `detail` while it is in `disabledKeys`. */
  disabledReason?: ReactNode;
  /** A short status on the picture, such as "In this post": an opaque chip at the top end, read with the item. */
  status?: ReactNode;
  className?: string;
};

type ItemElement = { props: Partial<MediaGridItemProps> };

/** The ids of the items, in order, so "select all" keeps the reading order. */
function itemIds(children: ReactNode): string[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement(child) && typeof (child as ItemElement).props.id === 'string' ? [(child as ItemElement).props.id!] : [],
  );
}

/** The new selection in choosing order: kept keys stay where they were, new ones follow in reading order. */
export function orderSelection(previous: readonly string[], next: Selection, all: readonly string[]): string[] {
  const chosen = next === 'all' ? new Set(all) : new Set(Array.from(next, String));
  const kept = previous.filter((key) => chosen.has(key));
  const added = (next === 'all' ? all : Array.from(next, String)).filter((key) => !previous.includes(key) && chosen.has(key));
  return [...kept, ...added];
}

type Shared = { order: readonly string[]; showOrder: boolean; disabled: readonly string[] };
const SharedContext = createContext<Shared>({ order: [], showOrder: false, disabled: [] });

/**
 * A grid of picture and video thumbnails, such as a media library. Arrow keys move across the grid;
 * Enter or a press opens an item (`onAction`). With `selectionMode="multiple"` each item has a check box
 * and a chosen item a thick ring and a filled check (or its number with `showOrder`), never colour alone.
 */
function MediaGridRoot({
  label,
  children,
  selectionMode = 'none',
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectionChange,
  showOrder = false,
  onAction,
  disabledKeys = [],
  className,
  ref,
}: MediaGridProps) {
  const [ownKeys, setOwnKeys] = useState<readonly string[]>(defaultSelectedKeys);
  const order = selectedKeys ?? ownKeys;
  return (
    <SharedContext.Provider value={{ order, showOrder, disabled: disabledKeys }}>
    <GridList
      ref={ref}
      aria-label={label}
      layout="grid"
      selectionMode={selectionMode}
      selectionBehavior="toggle"
      selectedKeys={order}
      disabledKeys={disabledKeys}
      disabledBehavior="selection"
      onSelectionChange={(next) => {
        const keys = orderSelection(order, next, itemIds(children));
        if (selectedKeys === undefined) setOwnKeys(keys);
        onSelectionChange?.(keys);
      }}
      onAction={onAction && ((key) => onAction(String(key)))}
      className={cx('kit-media-grid', className)}
      data-selection-mode={selectionMode}
    >
      {children}
    </GridList>
    </SharedContext.Provider>
  );
}

function Item({ id, label, thumb, name, detail, kind = 'image', disabledReason, status, className }: MediaGridItemProps) {
  const { order, showOrder, disabled } = useContext(SharedContext);
  const place = order.indexOf(id) + 1;
  const isDisabled = disabled.includes(id);
  return (
    <GridListItem id={id} textValue={label} className={cx('kit-media-grid__item', className)} data-kind={kind} data-unavailable={isDisabled || undefined}>
      {({ selectionMode, isSelected }) => (
        <>
          <span className="kit-media-grid__thumb">
            {thumb}
            {status != null && <span className="kit-media-grid__status">{status}</span>}
            {kind === 'video' && (
              <span className="kit-media-grid__video" aria-hidden="true">
                <svg viewBox={iconViewBox} fill="currentColor" focusable="false">
                  <path d={iconPath('videocam')} />
                </svg>
              </span>
            )}
          </span>
          {selectionMode === 'multiple' && (
            <AriaCheckbox slot="selection" className="kit-media-grid__check">
              <span className="kit-media-grid__box" aria-hidden="true">
                {isSelected && (showOrder && place > 0 ? <span className="kit-media-grid__order">{place}</span> : <span className="kit-media-grid__mark" />)}
              </span>
            </AriaCheckbox>
          )}
          {(name != null || detail != null || (isDisabled && disabledReason != null)) && (
            <span className="kit-media-grid__caption">
              {name != null && <span className="kit-media-grid__name">{name}</span>}
              {isDisabled && disabledReason != null ? (
                <span className="kit-media-grid__reason">{disabledReason}</span>
              ) : (
                detail != null && <span className="kit-media-grid__detail">{detail}</span>
              )}
            </span>
          )}
        </>
      )}
    </GridListItem>
  );
}

export const MediaGrid = /*#__PURE__*/ Object.assign(MediaGridRoot, { Item });
