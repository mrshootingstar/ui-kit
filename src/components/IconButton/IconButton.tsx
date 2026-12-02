import { type ReactNode, type Ref } from 'react';
import { Tooltip, TooltipTrigger, type ButtonProps as AriaButtonProps, type LinkProps as AriaLinkProps } from 'react-aria-components';
import { useThemeBoundary } from '../../internal';
import { browserThemeContainer } from '../../adapters';
import { IconButtonControl } from './TooltiplessIconButton';

export type IconButtonVariant = 'standard' | 'tonal' | 'filled' | 'outlined';

type Shared = {
  icon: ReactNode;
  label: string;
  variant?: IconButtonVariant;
  className?: string;
};

type Restyled = 'className' | 'children' | 'style' | 'aria-label';

export type IconButtonActionProps = Shared &
  Omit<AriaButtonProps, Restyled> & { href?: never; ref?: Ref<HTMLButtonElement> };

export type IconButtonLinkProps = Shared &
  Omit<AriaLinkProps, Restyled> & { href: string; ref?: Ref<HTMLAnchorElement> };

export type IconButtonProps = IconButtonActionProps | IconButtonLinkProps;

export function IconButton({ ref, ...others }: IconButtonProps) {
  const { variant = 'standard', ...props } = others;
  const [triggerRef, boundary] = useThemeBoundary<HTMLElement>(browserThemeContainer, ref as Ref<HTMLElement> | undefined);

  return (
    <TooltipTrigger>
      <IconButtonControl {...props} data-variant={variant} controlRef={triggerRef} />
      <Tooltip className="kit-icon-button__tooltip" offset={0} UNSTABLE_portalContainer={boundary}>
        {props.label}
      </Tooltip>
    </TooltipTrigger>
  );
}
