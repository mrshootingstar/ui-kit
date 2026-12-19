import { createContext, useContext, useState, type ReactNode, type Ref } from 'react';
import {
  Button as AriaButton,
  Checkbox as AriaCheckbox,
  Disclosure as AriaDisclosure,
  DisclosureGroup,
  DisclosurePanel,
  type Key,
} from 'react-aria-components';
import { cx, Mark } from '../../internal';

/** How many rows can be chosen; several, each by its own checkbox. */
export type SelectableListSelectionMode = 'multiple';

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
  /** The rows, as `SelectableList.Item` elements. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

type Choice = { chosen: readonly string[]; choose: (id: string, isSelected: boolean) => void };

const ChoiceContext = createContext<Choice>({ chosen: [], choose: () => {} });
const ItemContext = createContext<{ name: string }>({ name: '' });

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
      expandedKeys={expandedKeys}
      defaultExpandedKeys={defaultExpandedKeys}
      allowsMultipleExpanded={allowsMultipleExpanded}
      onExpandedChange={(keys: Set<Key>) => onExpandedChange?.([...keys].map(String))}
    >
      <ChoiceContext.Provider value={{ chosen, choose }}>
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
  /** A `SelectableList.Summary`, then a `SelectableList.Panel`. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLLIElement>;
};

/** One row: its checkbox at the start, then its summary and the open control, and the panel under them. */
function Item({ id, textValue, children, className, ref }: SelectableListItemProps) {
  const { chosen, choose } = useContext(ChoiceContext);
  const isSelected = chosen.includes(id);
  return (
    <li ref={ref} className={cx('kit-list-item', 'kit-selectable-list-item', className)} data-selected={isSelected || undefined}>
      <AriaDisclosure id={id} className="kit-selectable-list-item__disclosure">
        <AriaCheckbox
          className="kit-checkbox kit-selectable-list-item__check"
          aria-label={textValue}
          isSelected={isSelected}
          onChange={(next) => choose(id, next)}
        >
          <span className="kit-checkbox__box">{isSelected && <Mark kind="check" className="kit-checkbox__mark" />}</span>
        </AriaCheckbox>
        <ItemContext.Provider value={{ name: textValue }}>{children}</ItemContext.Provider>
      </AriaDisclosure>
    </li>
  );
}

export type SelectableListSummaryProps = {
  /** What the closed row shows, such as a figure, the name, a count and a state; buttons here stay their own targets. */
  children: ReactNode;
  className?: string;
};

/** The row's always-visible part, followed by the open control that covers the rest of the row. */
function Summary({ children, className }: SelectableListSummaryProps) {
  const { name } = useContext(ItemContext);
  return (
    <>
      <div className={cx('kit-selectable-list-item__summary', className)}>{children}</div>
      <AriaButton slot="trigger" className="kit-selectable-list-item__trigger" aria-label={name}>
        <Mark kind="chevron" className="kit-selectable-list-item__chevron" />
      </AriaButton>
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
  return <DisclosurePanel className={cx('kit-selectable-list-item__panel', className)}>{children}</DisclosurePanel>;
}

export const SelectableList = /*#__PURE__*/ Object.assign(SelectableListRoot, { Item, Summary, Panel });
