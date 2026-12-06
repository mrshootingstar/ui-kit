import type { ReactNode, Ref } from 'react';
import { browserRowScroll } from '../../adapters';
import { iconPath, iconViewBox } from '../../icons';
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
import { useRowOverflow } from './rowOverflow';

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

/**
 * A badge after a tab link's label. `label` is read after the link's name, such as "2 need you" in
 * "Week, 2 need you", and is never shown. With a `count` the badge shows the number (999+ above 999);
 * without one it is a dot. `error` adds the error glyph as well as the error colour.
 */
export type TabLinkBadge = {
  label: string;
  count?: number;
  status?: 'neutral' | 'error';
};

/** A link destination in a `TabLinks` row. */
export type TabLink = {
  id: string;
  label: string;
  href: string;
  /** A number shown after the label; it is read as part of the link's name. */
  count?: number;
  /** A badge with its own words and tone, in place of `count`. */
  badge?: TabLinkBadge;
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
  /** Scrolls the current tab into view on mount and whenever `current` changes; on by default for `primary`. */
  keepCurrentInView?: boolean;
  /**
   * `auto` (the default) fades an edge that has more tabs past it and, on a fine pointer, shows a button
   * there that scrolls the row; the buttons are for pointers only, since Tab reaches every link.
   */
  overflowHint?: 'auto' | 'none';
  className?: string;
  ref?: Ref<HTMLElement>;
};

const badgeCap = 999;

const glyph = (name: 'error' | 'chevron_left' | 'chevron_right', className: string) => (
  <svg className={className} viewBox={iconViewBox} fill="currentColor" aria-hidden="true">
    <path d={iconPath(name)} />
  </svg>
);

function BadgeMark({ badge }: { badge: TabLinkBadge }) {
  const { locale } = useLocale();
  const format = new Intl.NumberFormat(locale);
  const text = badge.count === undefined ? undefined : badge.count > badgeCap ? `${format.format(badgeCap)}+` : format.format(badge.count);
  const status = badge.status ?? 'neutral';
  return (
    <span className="kit-tabs__badge" data-status={status} data-dot={text === undefined && status === 'neutral' ? '' : undefined} aria-hidden="true">
      {status === 'error' && glyph('error', 'kit-tabs__badge-glyph')}
      {text}
    </span>
  );
}

/** The label and optional count; a space between them keeps the two words apart in the accessible name. */
function TabContent({ children, count, badge }: { children: ReactNode; count?: number; badge?: TabLinkBadge }) {
  const { locale } = useLocale();
  const shownCount = badge ? undefined : count;
  return (
    <span className="kit-tabs__content">
      <span className="kit-tabs__label">{children}</span>
      {shownCount !== undefined && ' '}
      {shownCount !== undefined && <span className="kit-tabs__count">{new Intl.NumberFormat(locale).format(shownCount)}</span>}
      {badge && ' '}
      {badge && <BadgeMark badge={badge} />}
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
export function TabLinks({ label, variant = 'primary', items, current, onNavigate, keepCurrentInView = variant === 'primary', overflowHint = 'auto', className, ref }: TabLinksProps) {
  const { rowRef, edges, page } = useRowOverflow<HTMLUListElement>(browserRowScroll, current, keepCurrentInView, '[aria-current="page"]');
  const hints = overflowHint === 'auto';
  const scrollButton = (toward: 'start' | 'end') =>
    hints && (
      <button type="button" tabIndex={-1} aria-hidden="true" className="kit-tab-links__scroll" data-toward={toward} onClick={() => page(toward)}>
        {glyph(toward === 'start' ? 'chevron_left' : 'chevron_right', 'kit-tab-links__scroll-glyph')}
      </button>
    );
  const list = (
    <div className="kit-tab-links__row" data-overflow-start={(hints && edges.start) || undefined} data-overflow-end={(hints && edges.end) || undefined}>
      {scrollButton('start')}
      <ul ref={rowRef} className="kit-tabs__list">
        {items.map((item) => (
          <li key={item.id} className="kit-tabs__entry">
            <AriaLink
              href={item.href}
              aria-current={item.id === current ? 'page' : undefined}
              aria-label={item.badge ? `${item.label}, ${item.badge.label}` : undefined}
              className="kit-tabs__tab"
            >
              <TabContent count={item.count} badge={item.badge}>
                {item.label}
              </TabContent>
            </AriaLink>
          </li>
        ))}
      </ul>
      {scrollButton('end')}
    </div>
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
