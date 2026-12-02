import type { ReactNode, Ref } from 'react';
import {
  Link as AriaLink,
  RouterProvider,
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  useLocale,
  type Key,
} from 'react-aria-components';
import { cx } from '../../internal';

/** `primary` sits under a top app bar and switches main views; `secondary` splits the content within one view. */
export type TabsVariant = 'primary' | 'secondary';

export type TabsProps = {
  variant?: TabsVariant;
  /** The selected tab's `id`. */
  selectedKey?: string;
  defaultSelectedKey?: string;
  onSelectionChange?: (id: string) => void;
  disabledKeys?: Iterable<string>;
  isDisabled?: boolean;
  /** One `Tabs.List` and a `Tabs.Panel` for each of its tabs. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

export type TabListProps = {
  /** Names the row of tabs, such as "Sections". */
  'aria-label'?: string;
  'aria-labelledby'?: string;
  /** The `Tabs.Tab` elements. */
  children: ReactNode;
  className?: string;
};

export type TabProps = {
  /** The tab's id; its panel takes the same `id`. */
  id: string;
  children: ReactNode;
  /** A number shown after the label, such as items waiting; it is read as part of the tab's name. */
  count?: number;
  isDisabled?: boolean;
  className?: string;
};

export type TabPanelProps = {
  /** The `id` of the tab that shows this panel. */
  id: string;
  children: ReactNode;
  className?: string;
};

/** A link destination in a `TabLinks` row. */
export type TabLink = {
  id: string;
  label: string;
  href: string;
  /** A number shown after the label; it is read as part of the link's name. */
  count?: number;
};

export type TabLinksProps = {
  /** Names the navigation landmark, such as "Review queue". */
  label: string;
  variant?: TabsVariant;
  items: readonly TabLink[];
  /** The id of the destination the reader is on; it is marked `aria-current="page"`. */
  current: string;
  /**
   * Client-side routing: called with a destination's id on a plain press, instead of loading its
   * `href`. Modified clicks (new tab, new window) keep the browser's own behaviour. Leave it out to
   * use real links, or a React Aria `RouterProvider` the app already has.
   */
  onNavigate?: (id: string) => void;
  className?: string;
  ref?: Ref<HTMLElement>;
};

/** The label and optional count; a space between them keeps the two words apart in the accessible name. */
function TabContent({ children, count }: { children: ReactNode; count?: number }) {
  const { locale } = useLocale();
  return (
    <span className="kit-tabs__content">
      <span className="kit-tabs__label">{children}</span>
      {count !== undefined && ' '}
      {count !== undefined && <span className="kit-tabs__count">{new Intl.NumberFormat(locale).format(count)}</span>}
    </span>
  );
}

/**
 * Tabs that switch panels on one page. Arrow keys move between tabs and show their panels; Home and
 * End jump to the ends. The row scrolls sideways when it is too narrow.
 */
function TabsRoot({ variant = 'primary', onSelectionChange, className, ...rest }: TabsProps) {
  return (
    <AriaTabs
      {...rest}
      onSelectionChange={onSelectionChange && ((key: Key) => onSelectionChange(String(key)))}
      className={cx('kit-tabs', className)}
      data-variant={variant}
    />
  );
}

function List({ className, ...rest }: TabListProps) {
  return <AriaTabList {...rest} className={cx('kit-tabs__list', className)} />;
}

function Tab({ children, count, className, ...rest }: TabProps) {
  return (
    <AriaTab {...rest} className={cx('kit-tabs__tab', className)}>
      <TabContent count={count}>{children}</TabContent>
    </AriaTab>
  );
}

function Panel({ className, ...rest }: TabPanelProps) {
  return <AriaTabPanel {...rest} className={cx('kit-tabs__panel', className)} />;
}

export const Tabs = /*#__PURE__*/ Object.assign(TabsRoot, { List, Tab, Panel });

/**
 * A tab row whose tabs are links to their own pages, inside a navigation landmark. The current one
 * is marked `aria-current="page"`; the browser's back button and new-tab clicks keep working.
 */
export function TabLinks({ label, variant = 'primary', items, current, onNavigate, className, ref }: TabLinksProps) {
  const list = (
    <ul className="kit-tabs__list">
      {items.map((item) => (
        <li key={item.id} className="kit-tabs__entry">
          <AriaLink href={item.href} aria-current={item.id === current ? 'page' : undefined} className="kit-tabs__tab">
            <TabContent count={item.count}>{item.label}</TabContent>
          </AriaLink>
        </li>
      ))}
    </ul>
  );
  const byHref = (href: string) => items.find((item) => item.href === href)?.id;
  return (
    <nav ref={ref} aria-label={label} className={cx('kit-tabs', 'kit-tab-links', className)} data-variant={variant}>
      {onNavigate ? (
        <RouterProvider
          navigate={(href) => {
            const id = byHref(href);
            if (id !== undefined) onNavigate(id);
          }}
        >
          {list}
        </RouterProvider>
      ) : (
        list
      )}
    </nav>
  );
}
