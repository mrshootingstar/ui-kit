import { type ReactNode, type Ref } from 'react';
import { Tooltip, TooltipTrigger, type ButtonProps as AriaButtonProps, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { useThemeBoundary } from '../../internal';
import { browserThemeContainer } from '../../adapters';
import { IconButtonBadgeContext, IconButtonControl, IconButtonToggleContext } from './TooltiplessIconButton';

export type IconButtonVariant = 'standard' | 'tonal' | 'filled' | 'outlined';

type Shared = {
  icon: ReactNode;
  label: string;
  variant?: IconButtonVariant;
  className?: string;
  /**
   * A count drawn as a badge on the icon's top-end corner, such as unread notifications; none when 0 or left out.
   * The badge is hidden from assistive technology: put the count in `label` too, such as "Notifications, 3 unread".
   */
  badge?: number;
  /** The largest count the badge shows; more shows as this number and a plus, such as "99+" (the default, 99). */
  badgeMax?: number;
};

type Restyled = 'className' | 'children' | 'style' | 'aria-label';

export type IconButtonActionProps = Shared &
  Omit<AriaButtonProps, Restyled> & {
    href?: never;
    ref?: Ref<HTMLButtonElement>;
  /**
   * Makes the button a toggle: written as `aria-pressed`, and drawn on a filled container with an edge, so the
   * pressed state differs by more than colour. Leave it out for a plain action.
   */
  isSelected?: boolean;
  };

export type IconButtonLinkProps = Shared &
  Omit<AriaLinkProps, Restyled> & { href: string; ref?: Ref<HTMLAnchorElement>; /** A link is never a toggle. */ isSelected?: never };

export type IconButtonProps = IconButtonActionProps | IconButtonLinkProps;

export function IconButton({ ref, ...others }: IconButtonProps) {
  const { variant = 'standard', badge, badgeMax, isSelected, ...props } = others;
  const [triggerRef, boundary] = useThemeBoundary<HTMLElement>(browserThemeContainer, ref as Ref<HTMLElement> | undefined);

  return (
    <TooltipTrigger>
      <IconButtonBadgeContext.Provider value={{ count: badge, max: badgeMax }}>
        <IconButtonToggleContext.Provider value={isSelected}>
          <IconButtonControl {...props} data-variant={variant} controlRef={triggerRef} />
        </IconButtonToggleContext.Provider>
      </IconButtonBadgeContext.Provider>
      <Tooltip className="kit-icon-button__tooltip" offset={0} UNSTABLE_portalContainer={boundary}>
        {props.label}
      </Tooltip>
    </TooltipTrigger>
  );
}
