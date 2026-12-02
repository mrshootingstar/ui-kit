import type { ReactNode, Ref } from 'react';
import { ActionTarget, cx, Mark } from '../../internal';

export type CardVariant = 'filled' | 'outlined' | 'secondary' | 'tertiary' | 'inverse';

/**
 * What pressing the whole card does: an action, or a destination when `href` is set. A button
 * action can be a toggle (`isSelected`, as in a set of choices); either kind can be disabled.
 */
export type CardAction =
  | { label: string; onPress: () => void; href?: never; isSelected?: boolean; isDisabled?: boolean }
  | { label: string; href: string; onPress?: never; isSelected?: never; isDisabled?: boolean };

export type CardProps = {
  variant?: CardVariant;
  /**
   * The card's one primary action. It covers the whole card as a single target named by its
   * label; links and buttons inside the content stay separate targets above it, never nested in it.
   */
  action?: CardAction;
  children?: ReactNode;
  className?: string;
  ref?: Ref<HTMLElement>;
};

/** A group of related content on a surface-container tier, or on a tonal or inverse fill to stand apart. */
export function Card({ variant = 'filled', action, children, className, ref }: CardProps) {
  const selectable = action?.isSelected !== undefined;
  return (
    <article
      ref={ref}
      className={cx('kit-card', className)}
      data-variant={variant}
      data-actionable={action ? true : undefined}
      data-selectable={selectable || undefined}
      data-selected={action?.isSelected || undefined}
      data-disabled={action?.isDisabled || undefined}
    >
      {action && (
        <ActionTarget
          action={action}
          aria-pressed={action.isSelected}
          isDisabled={action.isDisabled}
          className="kit-card__action"
        />
      )}
      {action?.isSelected && <Mark kind="check" className="kit-card__check" />}
      <div className="kit-card__content">{children}</div>
    </article>
  );
}
