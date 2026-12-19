import type { ReactNode, Ref } from 'react';
import {
  Button as AriaButton,
  Link as AriaLink,
  type ButtonProps as AriaButtonProps,
  type LinkProps as AriaLinkProps,
} from 'react-aria-components';
import { cx, Spinner, useForgetAnnouncements, useHiddenDescription } from '../../internal';
import { browserAnnouncements } from '../../adapters';

/** `secondary` is a filled button in the secondary colour, for a second brand colour stronger than `tonal`. */
export type ButtonVariant = 'filled' | 'tonal' | 'secondary' | 'danger' | 'outlined' | 'text';

/** `large` is the Material 3 Expressive medium size (56px tall) for one heavy action per screen, with the house corner. */
export type ButtonSize = 'default' | 'large';

type Shared = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconStart?: ReactNode;
  iconEnd?: ReactNode;
  className?: string;
  children?: ReactNode;
  /** Marks the button or link as the current item in a set, such as `page` while the reader is on the page it opens. */
  'aria-current'?: boolean | 'page' | 'step' | 'location' | 'date' | 'time' | 'true' | 'false';
  /**
   * Read after the name as the accessible description, never shown. Written as a hidden element
   * referenced by `aria-describedby` (after any `aria-describedby` of the caller's), not as the
   * `aria-description` attribute, so every browser and screen reader reads it.
   */
  'aria-description'?: string;
};

type Restyled = 'className' | 'children' | 'style';

export type ButtonActionProps = Shared &
  Omit<AriaButtonProps, Restyled> & { href?: never; ref?: Ref<HTMLButtonElement> };

export type ButtonLinkProps = Shared &
  Omit<AriaLinkProps, Restyled> & { href: string; ref?: Ref<HTMLAnchorElement> };

export type ButtonProps = ButtonActionProps | ButtonLinkProps;

function Content({ iconStart, iconEnd, children, isPending, description }: Shared & { isPending?: boolean; description?: ReactNode }) {
  return (
    <>
      {description}
      {isPending && <Spinner />}
      {iconStart && (
        <span className="kit-button__icon" aria-hidden="true">
          {iconStart}
        </span>
      )}
      <span className="kit-button__label">{children}</span>
      {iconEnd && (
        <span className="kit-button__icon" aria-hidden="true">
          {iconEnd}
        </span>
      )}
    </>
  );
}

const isLink = (props: ButtonProps): props is ButtonLinkProps => typeof props.href === 'string';

/** React Aria's Button, which drops its pending announcement as it leaves, so none outlives its name (#189). */
function AnnouncedButton({ ref, ...props }: AriaButtonProps & { ref?: Ref<HTMLButtonElement> }) {
  const buttonRef = useForgetAnnouncements(browserAnnouncements, ref);
  return <AriaButton {...props} ref={buttonRef} />;
}

// React Aria drops `aria-description` from the DOM; the hidden description stands in for it.
export function Button(props: ButtonProps) {
  const description = useHiddenDescription(props['aria-description'], props['aria-describedby']);
  if (isLink(props)) {
    const { variant = 'filled', size = 'default', iconStart, iconEnd, className, children, ...rest } = props;
    return (
      <AriaLink {...rest} aria-describedby={description.describedBy} className={cx('kit-button', className)} data-variant={variant} data-size={size}>
        <Content iconStart={iconStart} iconEnd={iconEnd} description={description.node}>
          {children}
        </Content>
      </AriaLink>
    );
  }
  const { variant = 'filled', size = 'default', iconStart, iconEnd, className, children, isPending, ...rest } = props;
  return (
    <AnnouncedButton {...rest} aria-describedby={description.describedBy} isPending={isPending} className={cx('kit-button', className)} data-variant={variant} data-size={size}>
      <Content iconStart={iconStart} iconEnd={iconEnd} isPending={isPending} description={description.node}>
        {children}
      </Content>
    </AnnouncedButton>
  );
}
