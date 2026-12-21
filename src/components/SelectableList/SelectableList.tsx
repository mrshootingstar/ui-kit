import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from 'react';
import {
  Button as AriaButton,
  Checkbox as AriaCheckbox,
  Disclosure as AriaDisclosure,
  DisclosureGroup,
  DisclosurePanel,
  DisclosureStateContext,
  type Key,
} from 'react-aria-components';
import { cx, Mark } from '../../internal';

/** How many rows can be chosen; several, each by its own checkbox. */
export type SelectableListSelectionMode = 'multiple';
/** Which way a closed row's open chevron points: `down` (the default), or `end`, toward the row's inline end (right, or left in right-to-left text); either way it points down while the row is open. */
export type SelectableListOpenIndicator = 'down' | 'end';

export type SelectableListProps = {
  /** Names the list for assistive technology. */
  label: string;
  /** Several rows can be chosen (the only mode today). */
  selectionMode?: SelectableListSelectionMode;
  /** The chosen rows' `id`s (controlled). */
  selectedKeys?: readonly string[];
  /** The rows chosen at first (uncontrolled). */
  defaultSelectedKeys?: readonly string[];
  /** Called with every chosen row's `id`, in the order they were chosen. */
  onSelectionChange?: (keys: string[]) => void;
  /** The open rows' `id`s (controlled). */
  expandedKeys?: readonly string[];
  /** The rows open at first (uncontrolled). */
  defaultExpandedKeys?: readonly string[];
  /** Called with every open row's `id`. */
  onExpandedChange?: (keys: string[]) => void;
  /** Lets several rows stay open at once; otherwise opening one closes the others. */
  allowsMultipleExpanded?: boolean;
  /** Turns off choosing on every row; the rows still open and their own buttons still work. */
  isDisabled?: boolean;
  /** `end` points each closed row's chevron toward the row's end, for rows that read as "more about this row"; it turns to point down while the row is open. */
  openIndicator?: SelectableListOpenIndicator;
  /** The rows, as `SelectableList.Item` elements. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

type Choice = { chosen: readonly string[]; choose: (id: string, isSelected: boolean) => void; isDisabled: boolean };

const ChoiceContext = createContext<Choice>({ chosen: [], choose: () => {}, isDisabled: false });
type ItemState = { name: string; isExpandable: boolean; isMounted: { readonly current: boolean } };

const ItemContext = createContext<ItemState>({ name: '', isExpandable: true, isMounted: { current: false } });

/**
 * A list whose rows are chosen by their own checkbox and open in place to show more, such as the
 * row's settings. Choosing and opening are separate targets, and the row's own buttons and fields
 * sit beside them, never inside another control.
 */
function SelectableListRoot({
  label,
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  expandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  allowsMultipleExpanded = false,
  isDisabled = false,
  openIndicator = 'down',
  children,
  className,
  ref,
}: SelectableListProps) {
  const [ownKeys, setOwnKeys] = useState<readonly string[]>(defaultSelectedKeys ?? []);
  const chosen = selectedKeys ?? ownKeys;
  const choose = (id: string, isSelected: boolean) => {
    const rest = chosen.filter((key) => key !== id);
    const next = isSelected ? [...rest, id] : rest;
    if (selectedKeys === undefined) setOwnKeys(next);
    onSelectionChange?.(next);
  };
  return (
    <DisclosureGroup
      ref={ref}
      className={cx('kit-selectable-list', className)}
      data-open-indicator={openIndicator === 'end' ? 'end' : undefined}
      expandedKeys={expandedKeys}
      defaultExpandedKeys={defaultExpandedKeys}
      allowsMultipleExpanded={allowsMultipleExpanded}
      onExpandedChange={(keys: Set<Key>) => onExpandedChange?.([...keys].map(String))}
    >
      <ChoiceContext.Provider value={{ chosen, choose, isDisabled }}>
        <ul aria-label={label} className="kit-list kit-selectable-list__list">
          {children}
        </ul>
      </ChoiceContext.Provider>
    </DisclosureGroup>
  );
}

export type SelectableListItemProps = {
  /** Identifies the row for `selectedKeys` and `expandedKeys`. */
  id: string;
  /** The row's name, as plain text: it names both the checkbox and the open button, so include the name the summary shows. */
  textValue: string;
  /** Turns off choosing this row; it still opens and its own buttons still work. The list's `isDisabled` wins over `false`. */
  isDisabled?: boolean;
  /**
   * Whether the row has an open control. Left out, it follows the children: a row with a direct
   * `SelectableList.Panel` child opens; one without has no open control, and its summary takes the
   * row's full width. Set it when the panel sits inside a fragment or your own component.
   */
  isExpandable?: boolean;
  /** A `SelectableList.Summary`, then a `SelectableList.Panel` if the row opens. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLLIElement>;
};

const hasPanel = (children: ReactNode) => Children.toArray(children).some((child) => isValidElement(child) && child.type === Panel);

/**
 * A key no `expandedKeys` holds, for a row with nothing to open: such a row never shows open, even
 * with its own `id` left in `expandedKeys` (as when its panel goes away while it is open). The row
 * stays the same disclosure element either way, so its checkbox keeps focus as the panel comes and goes.
 */
const closedKey = (id: string) => `${id}\u0000kit-selectable-list-closed`;

/** One row: its checkbox at the start, then its summary and the open control, and the panel under them. */
function Item({ id, textValue, isDisabled = false, isExpandable, children, className, ref }: SelectableListItemProps) {
  const { chosen, choose, isDisabled: isListDisabled } = useContext(ChoiceContext);
  const isSelected = chosen.includes(id);
  const isOff = isListDisabled || isDisabled;
  const opens = isExpandable ?? hasPanel(children);
  const isMounted = useRef(false);
  useLayoutEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);
  return (
    <li
      ref={ref}
      className={cx('kit-list-item', 'kit-selectable-list-item', className)}
      data-selected={isSelected || undefined}
      data-disabled={isOff || undefined}
      data-expandable={opens || undefined}
    >
      <AriaDisclosure id={opens ? id : closedKey(id)} className="kit-selectable-list-item__disclosure">
        <AriaCheckbox
          className="kit-checkbox kit-selectable-list-item__check"
          aria-label={textValue}
          isSelected={isSelected}
          isDisabled={isOff}
          onChange={(next) => choose(id, next)}
        >
          <span className="kit-checkbox__box">{isSelected && <Mark kind="check" className="kit-checkbox__mark" />}</span>
        </AriaCheckbox>
        <ItemContext.Provider value={{ name: textValue, isExpandable: opens, isMounted }}>{children}</ItemContext.Provider>
      </AriaDisclosure>
    </li>
  );
}

export type SelectableListSummaryProps = {
  /** What the closed row shows, such as a figure, the name, a count and a state; buttons here stay their own targets. */
  children: ReactNode;
  className?: string;
};

/** The row's always-visible part, followed by the open control that covers the rest of the row if the row opens. */
function Summary({ children, className }: SelectableListSummaryProps) {
  const { name, isExpandable } = useContext(ItemContext);
  return (
    <>
      <div className={cx('kit-selectable-list-item__summary', className)}>{children}</div>
      {isExpandable && (
        <AriaButton slot="trigger" className="kit-selectable-list-item__trigger" aria-label={name}>
          <Mark kind="chevron" className="kit-selectable-list-item__chevron" />
        </AriaButton>
      )}
    </>
  );
}

export type SelectableListPanelProps = {
  /** Shown under the summary while the row is open, such as the row's settings, fields and actions. */
  children: ReactNode;
  className?: string;
};

/** The part an open row shows under its summary. */
function Panel({ children, className }: SelectableListPanelProps) {
  const { isExpandable } = useContext(ItemContext);
  // An empty fragment, not null, keeps Panel's public return type unchanged.
  if (!isExpandable) return <></>;
  return <RowPanel className={className}>{children}</RowPanel>;
}

/**
 * React Aria hides a closed panel (`hidden="until-found"`) and listens for find-in-page only when
 * the row's open state changes, so a panel that mounts later in a closed row (one shown only while
 * the row is chosen) would show. Such a late panel is hidden here the same way, and opens its row
 * when find-in-page reveals it.
 */
function RowPanel({ children, className }: SelectableListPanelProps) {
  const { isMounted } = useContext(ItemContext);
  const state = useContext(DisclosureStateContext);
  const latest = useRef(state);
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    latest.current = state;
  });
  // On the row's first render its own layout effect runs after this one, so `isMounted` is still false.
  useLayoutEffect(() => {
    const panel = ref.current;
    if (!panel || !isMounted.current) return;
    if (!latest.current?.isExpanded) {
      panel.setAttribute('hidden', 'until-found');
      panel.style.setProperty('--disclosure-panel-width', '0px');
      panel.style.setProperty('--disclosure-panel-height', '0px');
    }
    const reveal = () => latest.current?.expand();
    panel.addEventListener('beforematch', reveal);
    return () => panel.removeEventListener('beforematch', reveal);
  }, [isMounted]);
  return (
    <DisclosurePanel ref={ref} className={cx('kit-selectable-list-item__panel', className)}>
      {children}
    </DisclosurePanel>
  );
}

export const SelectableList = /*#__PURE__*/ Object.assign(SelectableListRoot, { Item, Summary, Panel });
