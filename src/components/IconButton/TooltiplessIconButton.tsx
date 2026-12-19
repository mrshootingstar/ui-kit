import { createContext, useContext, type ReactNode, type Ref } from 'react';
import {
  Button as AriaButton,
  Link as AriaLink,
  useLocale,
  type ButtonProps as AriaButtonProps,
  type LinkProps as AriaLinkProps,
} from 'react-aria-components';
import { cx, Spinner, useForgetAnnouncements } from '../../internal';
import { browserAnnouncements } from '../../adapters';

type Shared = {
  icon: ReactNode;
  label: string;
  variant?: 'standard' | 'tonal' | 'filled' | 'outlined';
  className?: string;
};

type Restyled = 'className' | 'children' | 'style' | 'aria-label';

type ActionProps = Shared & Omit<AriaButtonProps, Restyled> & { href?: never; ref?: Ref<HTMLButtonElement> };

type LinkProps = Shared & Omit<AriaLinkProps, Restyled> & { href: string; ref?: Ref<HTMLAnchorElement> };

/**
 * IconButton without the hover and focus tooltip, in its own module: it imports no tooltip or overlay
 * code, so a page whose icon buttons are all tooltip-free does not ship React Aria's tooltip (#93).
 * The `label` stays the accessible name.
 */
export type TooltiplessIconButtonProps = ActionProps | LinkProps;

type WithoutRef<T> = T extends unknown ? Omit<T, 'ref'> : never;

const isLink = <P extends { href?: string }>(props: P): props is P & { href: string } => typeof props.href === 'string';

function Glyph({ icon }: { icon: ReactNode }) {
  return (
    <span className="kit-icon-button__icon" aria-hidden="true">
      {icon}
    </span>
  );
}

type Variant = NonNullable<Shared['variant']>;

/** IconButton's count badge (#195), handed to the shared control without changing its props. */
export const IconButtonBadgeContext = createContext<{ count?: number; max?: number }>({});

/** IconButton's toggle state (#193), `isSelected`, handed to the shared control without changing its props. */
export const IconButtonToggleContext = createContext<boolean | undefined>(undefined);

/** The count badge on the icon's corner; hidden from assistive technology, so the label carries the count. */
function CountBadge() {
  const { count, max = 99 } = useContext(IconButtonBadgeContext);
  const { locale } = useLocale();
  if (!count || count <= 0) return null;
  const format = new Intl.NumberFormat(locale);
  return (
    <span className="kit-icon-button__badge" aria-hidden="true">
      {count > max ? `${format.format(max)}+` : format.format(count)}
    </span>
  );
}

/**
 * The icon button itself, shared with IconButton, which wraps it in a tooltip trigger. Its props mirror
 * IconButton's (declared here so neither module imports the other's types); IconButton passing its
 * props in keeps the two in step at compile time. Each wrapper resolves the variant and writes it as
 * `data-variant`.
 */
export function IconButtonControl({
  controlRef,
  ...props
}: WithoutRef<Omit<ActionProps, 'variant'> | Omit<LinkProps, 'variant'>> & { 'data-variant': Variant; controlRef: Ref<HTMLElement> | undefined }) {
  // The pending announcement names the button by reference; leaving drops it, so it never outlives the name (#189).
  const buttonRef = useForgetAnnouncements(browserAnnouncements, controlRef);
  const isSelected = useContext(IconButtonToggleContext);
  if (isLink(props)) {
    const { icon, label, className, ...rest } = props;
    return (
      <AriaLink {...rest} ref={controlRef as Ref<HTMLAnchorElement>} aria-label={label} className={cx('kit-icon-button', className)}>
        <Glyph icon={icon} />
        <CountBadge />
      </AriaLink>
    );
  }
  const { icon, label, className, ...rest } = props;
  const toggle = isSelected === undefined ? {} : { 'aria-pressed': isSelected, 'data-selected': isSelected || undefined };
  return (
    <AriaButton {...rest} {...toggle} ref={buttonRef} aria-label={label} className={cx('kit-icon-button', className)}>
      {rest.isPending ? <Spinner /> : <Glyph icon={icon} />}
      <CountBadge />
    </AriaButton>
  );
}

export function TooltiplessIconButton({ ref, variant = 'standard', ...props }: TooltiplessIconButtonProps) {
  return <IconButtonControl {...props} data-variant={variant} controlRef={ref as Ref<HTMLElement> | undefined} />;
}
