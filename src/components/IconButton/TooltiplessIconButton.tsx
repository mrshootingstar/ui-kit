import { type ReactNode, type Ref } from 'react';
import {
  Button as AriaButton,
  Link as AriaLink,
  type ButtonProps as AriaButtonProps,
  type LinkProps as AriaLinkProps,
} from 'react-aria-components';
import { cx, Spinner } from '../../internal';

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
  if (isLink(props)) {
    const { icon, label, className, ...rest } = props;
    return (
      <AriaLink {...rest} ref={controlRef as Ref<HTMLAnchorElement>} aria-label={label} className={cx('kit-icon-button', className)}>
        <Glyph icon={icon} />
      </AriaLink>
    );
  }
  const { icon, label, className, ...rest } = props;
  return (
    <AriaButton {...rest} ref={controlRef as Ref<HTMLButtonElement>} aria-label={label} className={cx('kit-icon-button', className)}>
      {rest.isPending ? <Spinner /> : <Glyph icon={icon} />}
    </AriaButton>
  );
}

export function TooltiplessIconButton({ ref, variant = 'standard', ...props }: TooltiplessIconButtonProps) {
  return <IconButtonControl {...props} data-variant={variant} controlRef={ref as Ref<HTMLElement> | undefined} />;
}
