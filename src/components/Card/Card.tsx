import { useEffect, useRef, type ReactNode, type Ref } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { browserFocus } from '../../adapters';
import { ActionTarget, cx, Mark } from '../../internal';

export type CardVariant = 'filled' | 'outlined' | 'secondary' | 'tertiary' | 'inverse';

/**
 * What pressing the whole card does: an action, or a destination when `href` is set. A button
 * action can be a toggle (`isSelected`, as in a set of choices); either kind can be disabled.
 */
export type CardAction =
  | { label: string; onPress: () => void; href?: never; isSelected?: boolean; isDisabled?: boolean }
  | { label: string; href: string; onPress?: never; isSelected?: never; isDisabled?: boolean };

/**
 * A card the person can include or leave out, such as one tile of a set. Left out, it is an empty
 * slot: no fill, a dashed edge, a leading plus and the `empty` content, the whole tile one button.
 * Included, it is a filled card with a solid edge holding `children`, and a check badge in its top
 * end corner that leaves it out again. Focus follows the press to the other state's button.
 */
export type CardInclude = {
  isIncluded: boolean;
  onIncludedChange: (isIncluded: boolean) => void;
  /** What the empty slot shows, such as an icon, a name and a short second line. */
  empty: ReactNode;
  /** The empty slot's accessible name, such as "Add Notes"; it should contain the visible name. */
  addLabel: string;
  /** The check badge's accessible name, such as "Remove Notes". */
  removeLabel: string;
  isDisabled?: boolean;
};

export type CardProps = {
  variant?: CardVariant;
  /** Makes the card one of a set the person includes or leaves out; `action` is ignored while it is set. */
  include?: CardInclude;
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
export function Card({ variant = 'filled', include, action, children, className, ref }: CardProps) {
  if (include) {
    return (
      <IncludeCard include={include} variant={variant} className={className} ref={ref}>
        {children}
      </IncludeCard>
    );
  }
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

type IncludeCardProps = { include: CardInclude; variant: CardVariant; children?: ReactNode; className?: string; ref?: Ref<HTMLElement> };

function IncludeCard({ include, variant, children, className, ref }: IncludeCardProps) {
  const { isIncluded, onIncludedChange, empty, addLabel, removeLabel, isDisabled } = include;
  const target = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    browserFocus.moveTo(target.current);
  }, [isIncluded]);
  const press = (next: boolean) => () => {
    moveFocus.current = true;
    onIncludedChange(next);
  };
  return (
    <article
      ref={ref}
      className={cx('kit-card', className)}
      data-variant={variant}
      data-include={isIncluded ? 'included' : 'empty'}
      data-disabled={isDisabled || undefined}
    >
      {isIncluded ? (
        <>
          <div className="kit-card__content">{children}</div>
          <AriaButton ref={target} className="kit-card__badge" aria-label={removeLabel} isDisabled={isDisabled} onPress={press(false)}>
            <Mark kind="check" />
          </AriaButton>
        </>
      ) : (
        <AriaButton ref={target} className="kit-card__add" aria-label={addLabel} isDisabled={isDisabled} onPress={press(true)}>
          <span className="kit-card__plus" aria-hidden="true" />
          <span className="kit-card__empty">{empty}</span>
        </AriaButton>
      )}
    </article>
  );
}
