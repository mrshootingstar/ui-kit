import type { ReactNode, Ref } from 'react';
import { cx } from '../../internal';

export type CalloutStatus = 'neutral' | 'success' | 'warning' | 'error';

export type CalloutProps = {
  /** The tone. Its words carry the meaning, never its colour alone. */
  status?: CalloutStatus;
  title?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  /** One action beside the message, such as a text or tonal Button. */
  action?: ReactNode;
  /**
   * Announces the message when it appears: `polite` (a status) or `assertive` (an alert, for
   * errors that block the task). Left out, the callout is static content.
   */
  announce?: 'polite' | 'assertive';
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const roles = { polite: 'status', assertive: 'alert' } as const;

/** An inline message on a tonal container: a note, a result, a warning or an error. */
export function Callout({ status = 'neutral', title, icon, children, action, announce, className, ref }: CalloutProps) {
  return (
    <div ref={ref} role={announce && roles[announce]} className={cx('kit-callout', className)} data-status={status}>
      {icon && (
        <span className="kit-callout__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <div className="kit-callout__main">
        <div className="kit-callout__content">
          {title && <p className="kit-callout__title">{title}</p>}
          {children && <div className="kit-callout__body">{children}</div>}
        </div>
        {action && <div className="kit-callout__action">{action}</div>}
      </div>
    </div>
  );
}
