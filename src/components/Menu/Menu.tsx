import { Children, isValidElement, type ReactNode, type Ref } from 'react';
import {
  Header,
  Keyboard,
  Menu as AriaMenu,
  MenuItem,
  MenuSection,
  MenuTrigger,
  Popover,
  VisuallyHidden,
  type Key,
  type Selection,
} from 'react-aria-components';
import { cx, Mark, useMeasuredThemeBoundary } from '../../internal';
import { browserThemeContainer } from '../../adapters';

export type MenuProps = {
  /** The kit Button or IconButton that opens the menu. */
  trigger: ReactNode;
  /** Names the menu; usually the trigger's label. */
  'aria-label'?: string;
  /** The commands, as `Menu.Item` and `Menu.Section` elements. */
  children: ReactNode;
  /** Runs the chosen item's `id`. */
  onAction?: (id: string) => void;
  /** `single` or `multiple` for checked items; `none` (the default) for commands. */
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedKeys?: Iterable<string>;
  defaultSelectedKeys?: Iterable<string>;
  onSelectionChange?: (ids: Set<string>) => void;
  disabledKeys?: Iterable<string>;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/** The ids of every enabled item, which React Aria's "all" selection (Ctrl or Cmd+A) stands for. */
function enabledItemIds(children: ReactNode, disabled: ReadonlySet<string>): string[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<MenuItemProps | MenuSectionProps>(child)) return [];
    if (child.type === Section) return enabledItemIds(child.props.children, disabled);
    const item = child.props as MenuItemProps;
    return child.type === Item && !item.isDisabled && !disabled.has(item.id) ? [item.id] : [];
  });
}

const ids = (selection: Selection, children: ReactNode, disabledKeys: Iterable<string> = []) =>
  new Set(selection === 'all' ? enabledItemIds(children, new Set(disabledKeys)) : [...selection].map(String));

/**
 * Commands or settings behind a button. Arrow keys move, typing jumps to an item, Escape closes
 * and focus returns to the trigger. Set `selectionMode` for checked items.
 */
function MenuRoot({ trigger, isOpen, defaultOpen, onOpenChange, onAction, onSelectionChange, className, ref, ...rest }: MenuProps) {
  const [anchorRef, boundary, isMeasured] = useMeasuredThemeBoundary<HTMLSpanElement>(browserThemeContainer);
  return (
    <MenuTrigger isOpen={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <span ref={anchorRef} className="kit-menu__anchor" hidden />
      {trigger}
      {isMeasured && (
      <Popover className="kit-menu__popover" offset={0} UNSTABLE_portalContainer={boundary}>
        <AriaMenu
          {...rest}
          onAction={onAction && ((key: Key) => onAction(String(key)))}
          onSelectionChange={onSelectionChange && ((selection: Selection) => onSelectionChange(ids(selection, rest.children, rest.disabledKeys)))}
          ref={ref}
          className={cx('kit-menu', className)}
        />
      </Popover>
      )}
    </MenuTrigger>
  );
}

export type MenuItemProps = {
  /** The item's id, reported by the menu's `onAction` and selection. */
  id: string;
  children: ReactNode;
  /** The text for typeahead when `children` is not plain text. */
  textValue?: string;
  isDisabled?: boolean;
  /** Runs when this item is chosen, beside the menu's `onAction`. */
  onAction?: () => void;
  icon?: ReactNode;
  /** A keyboard shortcut shown at the item's end, such as "Ctrl+S"; the app handles the key. */
  shortcut?: string;
  /**
   * Makes the item a real link (`<a role="menuitem">`) to this address. Choosing it follows the link,
   * through an app-wide React Aria `RouterProvider` if there is one, and still calls `onAction`.
   */
  href?: string;
  /**
   * With `href`: where the link opens. `_blank` opens a new tab, adds `rel="noopener noreferrer"`
   * (unless you set `rel`), draws an open-in-new arrow at the item's end and adds `newTabLabel` to its name.
   */
  target?: string;
  /** With `href`: the link's `rel`. */
  rel?: string;
  /** With `target="_blank"`: the visually hidden words read after the item's text. Default "opens in a new tab". */
  newTabLabel?: string;
  className?: string;
};

function Item({ children, icon, shortcut, className, textValue, href, target, rel, newTabLabel = 'opens in a new tab', ...rest }: MenuItemProps) {
  const opensNewTab = href !== undefined && target === '_blank';
  const link = href === undefined ? {} : { href, target, rel: rel ?? (opensNewTab ? 'noopener noreferrer' : undefined) };
  return (
    <MenuItem
      {...rest}
      {...link}
      textValue={textValue ?? (typeof children === 'string' ? children : undefined)}
      className={cx('kit-menu__item', className)}
    >
      {({ isSelected, selectionMode }) => (
        <>
          {selectionMode !== 'none' && (
            <span className="kit-menu__check" aria-hidden="true">
              {isSelected && <Mark kind="check" />}
            </span>
          )}
          {icon && (
            <span className="kit-menu__icon" aria-hidden="true">
              {icon}
            </span>
          )}
          <span className="kit-menu__label">
            {children}
            {opensNewTab && <VisuallyHidden elementType="span">{` ${newTabLabel}`}</VisuallyHidden>}
          </span>
          {shortcut && <Keyboard className="kit-menu__shortcut">{shortcut}</Keyboard>}
          {opensNewTab && (
            <span className="kit-menu__new-tab" aria-hidden="true">
              <Mark kind="open-in-new" />
            </span>
          )}
        </>
      )}
    </MenuItem>
  );
}

export type MenuSectionProps = {
  id?: string;
  /** The section's visible title, which also names it. */
  title: ReactNode;
  /** The section's `Menu.Item` elements. */
  children: ReactNode;
  className?: string;
};

function Section({ title, children, className, ...rest }: MenuSectionProps) {
  return (
    <MenuSection {...rest} className={cx('kit-menu__section', className)}>
      <Header className="kit-menu__header">{title}</Header>
      {children}
    </MenuSection>
  );
}

export const Menu = /*#__PURE__*/ Object.assign(MenuRoot, { Item, Section });
