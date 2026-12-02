import type { ReactNode, Ref } from 'react';
import { cx } from '../../internal';

/** The status tones, and `tertiary`: the scheme's accent role for a mark that is not a status. */
export type BadgeStatus = 'neutral' | 'success' | 'warning' | 'error' | 'tertiary';

export type BadgeProps = {
  /** The badge text: a count or a short status. Its words carry the meaning, never its colour alone. */
  label: string;
  status?: BadgeStatus;
  icon?: ReactNode;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
};

/** A non-interactive count or status. */
export function Badge({ label, status = 'neutral', icon, className, ref }: BadgeProps) {
  return (
    <span ref={ref} className={cx('kit-badge', className)} data-status={status}>
      {icon && (
        <span className="kit-badge__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="kit-badge__label">{label}</span>
    </span>
  );
}
