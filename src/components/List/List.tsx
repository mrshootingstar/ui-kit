import { useId, type ReactNode, type Ref } from 'react';
import { ActionTarget, cx, type PrimaryAction } from '../../internal';

export type ListProps = {
  /** Names the list for assistive technology. */
  label: string;
  /** An ordered list (`ol`) when the order means something. */
  ordered?: boolean;
  /** The rows, as `ListItem` elements. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLOListElement & HTMLUListElement>;
};

/** A semantic list of rows. */
export function List({ label, ordered = false, children, className, ref }: ListProps) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag ref={ref} aria-label={label} className={cx('kit-list', className)}>
      {children}
    </Tag>
  );
}

export type ListItemProps = {
  label: ReactNode;
  overline?: ReactNode;
  supporting?: ReactNode;
  /** Something small at the start: an icon, an avatar or a picture. */
  leading?: ReactNode;
  /** A short status at the end, such as a count; never a second action. */
  trailing?: ReactNode;
  /**
   * Makes the whole row one target. Its label is the accessible name, so include the row's
   * visible label in it; the supporting and trailing text describe it.
   */
  action?: PrimaryAction;
  /** Marks the row for where the reader is now. */
  current?: boolean;
  className?: string;
  ref?: Ref<HTMLLIElement>;
};

/** One row of a List: leading, text lines and trailing, read-only or one action as a whole. */
export function ListItem({ label, overline, supporting, leading, trailing, action, current = false, className, ref }: ListItemProps) {
  const id = useId();
  const overlineId = overline === undefined ? undefined : `${id}-overline`;
  const supportingId = supporting === undefined ? undefined : `${id}-supporting`;
  const trailingId = trailing === undefined ? undefined : `${id}-trailing`;
  const describedBy = [overlineId, supportingId, trailingId].filter(Boolean).join(' ') || undefined;
  // With an action, the target carries the name and (through aria-describedby) the other lines, so the row is read once.
  const describing = action ? true : undefined;
  const parts = (
    <>
      {leading !== undefined && (
        <span className="kit-list-item__leading">
          {leading}
        </span>
      )}
      <span className="kit-list-item__text">
        {overline !== undefined && (
          <span id={overlineId} className="kit-list-item__overline">
            {overline}
          </span>
        )}
        <span className="kit-list-item__label">{label}</span>
        {supporting !== undefined && (
          <span id={supportingId} className="kit-list-item__supporting">
            {supporting}
          </span>
        )}
      </span>
      {trailing !== undefined && (
        <span id={trailingId} className="kit-list-item__trailing">
          {trailing}
        </span>
      )}
    </>
  );
  return (
    <li
      ref={ref}
      className={cx('kit-list-item', className)}
      data-current={current || undefined}
      aria-current={!action && current ? 'true' : undefined}
    >
      <span className="kit-list-item__row" aria-hidden={describing}>
        {parts}
      </span>
      {action && (
        <ActionTarget
          action={action}
          className="kit-list-item__action"
          aria-describedby={describedBy}
          aria-current={current ? (action.href !== undefined ? 'page' : 'true') : undefined}
        />
      )}
    </li>
  );
}
