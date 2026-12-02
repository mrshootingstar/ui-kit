import type { ReactNode } from 'react';
import { Button as AriaButton, Link as AriaLink } from 'react-aria-components';

/** What pressing a whole card or list item does: an action, or a destination when `href` is set. */
export type PrimaryAction = { label: string; onPress: () => void; href?: never } | { label: string; href: string; onPress?: never };

type Props = {
  action: PrimaryAction;
  className: string;
  /** Overrides the action's label as its accessible name source (e.g. visible content). */
  children?: ReactNode;
  'aria-describedby'?: string;
  'aria-current'?: 'page' | 'true';
  /** A toggle's state, written as `aria-pressed` on a button action. */
  'aria-pressed'?: boolean;
  isDisabled?: boolean;
};

/** One RAC Button or Link for a primary action, named by the action's label. */
export function ActionTarget({ action, className, children, isDisabled, 'aria-pressed': pressed, ...aria }: Props) {
  const naming = { 'aria-label': action.label, ...aria };
  return action.href !== undefined ? (
    <AriaLink {...naming} href={action.href} isDisabled={isDisabled} className={className}>
      {children}
    </AriaLink>
  ) : (
    <AriaButton {...naming} aria-pressed={pressed} onPress={action.onPress} isDisabled={isDisabled} className={className}>
      {children}
    </AriaButton>
  );
}
