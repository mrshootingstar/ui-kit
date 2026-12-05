import type { CSSProperties, ReactNode, Ref } from 'react';
import { useCallback, useState } from 'react';
import { Button as AriaButton, Link as AriaLink, RouterProvider, useLocale } from 'react-aria-components';
import { browserWordMeasure } from '../../adapters';
import { assignRef, cx, useHiddenDescription } from '../../internal';
import { Menu } from '../Menu';
import { useLabelFit } from './parts/labelFit';

/**
 * A badge on a destination's icon. `label` is read after the destination's name, such as
 * "4 unread" in "Messages, 4 unread"; it is never shown. With a `count` the badge shows the
 * number (999+ above 999); without one it is a dot.
 */
export type DestinationBadge = {
  count?: number;
  label: string;
};

export type Destination = {
  id: string;
  label: string;
  icon: ReactNode;
  href: string;
  badge?: DestinationBadge;
  /** Read after the name as the link's accessible description, such as "Your progress and settings"; never shown. */
  description?: string;
};

const badgeCap = 999;

function BadgeMark({ badge }: { badge: DestinationBadge }) {
  const { locale } = useLocale();
  if (badge.count === undefined) return <span className="kit-navigation__badge" data-dot="" />;
  const format = new Intl.NumberFormat(locale);
  const text = badge.count > badgeCap ? `${format.format(badgeCap)}+` : format.format(badge.count);
  return <span className="kit-navigation__badge">{text}</span>;
}

export type NavigationProps = {
  /** Names the navigation landmark, such as "Main". */
  label: string;
  items: readonly Destination[];
  /** The id of the destination the reader is on; it is marked `aria-current="page"`. */
  current: string;
  /**
   * Client-side routing: called with a destination's id on a plain press, instead of loading
   * its `href`. Modified clicks (new tab, new window) keep the browser's own behaviour. Leave it
   * out to use real links, or a React Aria `RouterProvider` the app already has.
   */
  onNavigate?: (id: string) => void;
  /**
   * One destination after the list, such as the reader's own page: pinned to the foot of the rail
   * below a rule, or at the bar's trailing edge after a rule. It looks and routes like the items and
   * is current when `current` is its id, but it is not counted in the list. Its `id` and `href`
   * must differ from every item's.
   */
  footer?: Destination;
  /**
   * Makes the footer a button that opens a kit menu of commands, such as the reader's account with
   * Sign out: pass `Menu.Item` and `Menu.Section` elements. The footer keeps its look but is never
   * current and its `href` is not used; it is announced as a menu button.
   */
  footerMenu?: ReactNode;
  /** Runs the id of the footer menu's chosen item. */
  onFooterAction?: (id: string) => void;
  className?: string;
  ref?: Ref<HTMLElement>;
};

export type NavigationRailProps = NavigationProps & {
  /** Content above the destinations, such as a wordmark or a menu button; it is not a destination. */
  header?: ReactNode;
};

function DestinationFace({ destination }: { destination: Destination }) {
  const { icon, label, badge } = destination;
  return (
    <>
      <span className="kit-navigation__indicator" aria-hidden="true">
        {icon}
        {badge !== undefined && <BadgeMark badge={badge} />}
      </span>
      <span className="kit-navigation__label">{label}</span>
    </>
  );
}

const nameWithBadge = ({ label, badge }: Destination) => (badge === undefined ? undefined : `${label}, ${badge.label}`);

function DestinationLink({ destination, current }: { destination: Destination; current: string }) {
  const hidden = useHiddenDescription(destination.description, undefined);
  return (
    <AriaLink
      href={destination.href}
      aria-current={destination.id === current ? 'page' : undefined}
      aria-label={nameWithBadge(destination)}
      aria-describedby={hidden.describedBy}
      className="kit-navigation__item"
    >
      {hidden.node}
      <DestinationFace destination={destination} />
    </AriaLink>
  );
}

function DestinationMenu({ destination, menu, onAction }: { destination: Destination; menu: ReactNode; onAction?: (id: string) => void }) {
  const hidden = useHiddenDescription(destination.description, undefined);
  return (
    <Menu
      onAction={onAction}
      trigger={
        <AriaButton aria-label={nameWithBadge(destination)} aria-describedby={hidden.describedBy} className="kit-navigation__item">
          {hidden.node}
          <DestinationFace destination={destination} />
        </AriaButton>
      }
    >
      {menu}
    </Menu>
  );
}

function Navigation({ label, items, current, onNavigate, footer, footerMenu, onFooterAction, className, ref, layout, header }: NavigationRailProps & { layout: 'bar' | 'rail' }) {
  const destinations = (
    <>
      <ul className="kit-navigation__list">
        {items.map((item) => (
          <li key={item.id} className="kit-navigation__entry">
            <DestinationLink destination={item} current={current} />
          </li>
        ))}
      </ul>
      {footer !== undefined && (
        <div className="kit-navigation__footer">
          {footerMenu === undefined ? (
            <DestinationLink destination={footer} current={current} />
          ) : (
            <DestinationMenu destination={footer} menu={footerMenu} onAction={onFooterAction} />
          )}
        </div>
      )}
    </>
  );
  const all = footer === undefined ? items : [...items, footer];
  const byHref = (href: string) => all.find((destination) => destination.href === href)?.id;
  // Only the bar's equal shares squeeze labels; the rail grows with the text size.
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const fit = useLabelFit(browserWordMeasure, container, layout === 'bar' ? '.kit-navigation__label' : undefined, all.map((destination) => destination.label).join('\n'));
  const style = {
    ...(footer === undefined ? undefined : { '--_kit-navigation-count': items.length }),
    ...(fit.scale < 1 ? { '--_kit-navigation-label-fit': fit.scale } : undefined),
  } as CSSProperties;
  const setRef = useCallback(
    (node: HTMLElement | null) => {
      setContainer(node);
      assignRef(ref, node);
    },
    [ref],
  );
  return (
    <nav ref={setRef} aria-label={label} className={cx('kit-navigation', className)} data-layout={layout} data-labels={fit.hidden ? 'hidden' : undefined} style={style}>
      {header !== undefined && <div className="kit-navigation__header">{header}</div>}
      {onNavigate ? (
        <RouterProvider
          navigate={(href) => {
            const id = byHref(href);
            if (id !== undefined) onNavigate(id);
          }}
        >
          {destinations}
        </RouterProvider>
      ) : (
        destinations
      )}
    </nav>
  );
}

/** Three to five top destinations along the bottom of a compact screen, the footer counting as one. */
export function NavigationBar(props: NavigationProps) {
  return <Navigation {...props} layout="bar" />;
}

/** Three to seven top destinations down the side of a wide screen, with an optional header above them and an optional footer at the foot. */
export function NavigationRail(props: NavigationRailProps) {
  return <Navigation {...props} layout="rail" />;
}
