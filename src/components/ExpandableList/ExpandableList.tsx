import { type ReactNode, type Ref } from 'react';
import {
  Button as AriaButton,
  Disclosure as AriaDisclosure,
  DisclosureGroup,
  DisclosurePanel,
  type Key,
} from 'react-aria-components';
import { cx, Mark } from '../../internal';

export type ExpandableListProps = {
  /** Names the list for assistive technology. */
  label: string;
  /** The open row's `id`, or `null` for none (controlled). */
  expandedKey?: string | null;
  /** The row open at first (uncontrolled). */
  defaultExpandedKey?: string | null;
  /** Called with the newly open row's `id`, or `null` when the open row closes. */
  onExpandedChange?: (key: string | null) => void;
  /** The rows, as `ExpandableListItem` elements. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const toKeys = (key: string | null | undefined) => (key === undefined ? undefined : key === null ? [] : [key]);

/** A list whose rows open one at a time to show more, such as the row's primary action. */
export function ExpandableList({ label, expandedKey, defaultExpandedKey, onExpandedChange, children, className, ref }: ExpandableListProps) {
  return (
    <DisclosureGroup
      ref={ref}
      className={cx('kit-expandable-list', className)}
      expandedKeys={toKeys(expandedKey)}
      defaultExpandedKeys={toKeys(defaultExpandedKey)}
      onExpandedChange={(keys: Set<Key>) => {
        const [first] = keys;
        onExpandedChange?.(first === undefined ? null : String(first));
      }}
    >
      <ul aria-label={label} className="kit-list kit-expandable-list__list">
        {children}
      </ul>
    </DisclosureGroup>
  );
}

export type ExpandableListItemProps = {
  /** Identifies the row for `expandedKey`. */
  id: string;
  /** The row's name; the trigger's accessible name. */
  label: ReactNode;
  overline?: ReactNode;
  supporting?: ReactNode;
  /** Something small at the start, such as a `ListFigure`, an icon or an avatar. */
  leading?: ReactNode;
  /** A short status at the end, such as a `Badge` with an icon; never a second action. */
  trailing?: ReactNode;
  /** Marks the row for where the reader is now. */
  current?: boolean;
  /** Shown under the row's text while it is open, such as the screen's primary action. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLLIElement>;
  /** The row's trigger button, for moving focus to the row on arrival (`triggerRef.current.focus()`). */
  triggerRef?: Ref<HTMLButtonElement>;
};

/** One row of an ExpandableList: the whole row opens and closes the panel under its text. */
export function ExpandableListItem({ id, label, overline, supporting, leading, trailing, current = false, children, className, ref, triggerRef }: ExpandableListItemProps) {
  return (
    <li ref={ref} className={cx('kit-list-item', 'kit-expandable-list-item', className)} data-current={current || undefined}>
      <AriaDisclosure id={id} className="kit-expandable-list-item__disclosure">
        <AriaButton
          ref={triggerRef}
          slot="trigger"
          className="kit-expandable-list-item__trigger"
          // No aria-labelledby: the button is named by its own text in reading order, so the name is what it shows (WCAG 2.5.3).
          // The spaces between parts keep that name readable where no layout separates them; grid and flex drop them visually.
          aria-current={current ? 'true' : undefined}
        >
          {leading !== undefined && (
            <span className="kit-list-item__leading kit-expandable-list-item__leading">
              {leading}
            </span>
          )}
          {' '}
          <span className="kit-list-item__text kit-expandable-list-item__text">
            {overline !== undefined && (
              <span className="kit-list-item__overline">
                {overline}
              </span>
            )}
            {' '}
            <span className="kit-list-item__label">
              {label}
            </span>
            {' '}
            {supporting !== undefined && (
              <span className="kit-list-item__supporting">
                {supporting}
              </span>
            )}
          </span>
          {' '}
          {trailing !== undefined && (
            <span className="kit-list-item__trailing kit-expandable-list-item__trailing">
              {trailing}
            </span>
          )}
          <Mark kind="chevron" className="kit-expandable-list-item__chevron" />
        </AriaButton>
        <DisclosurePanel className="kit-expandable-list-item__panel">{children}</DisclosurePanel>
      </AriaDisclosure>
    </li>
  );
}
