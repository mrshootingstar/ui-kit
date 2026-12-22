import type { ReactNode, Ref } from 'react';
import { iconCheck, iconError, iconInfo, iconViewBox, iconWarning } from '../../icons';
import { cx } from '../../internal';

export type CalloutStatus = 'neutral' | 'success' | 'warning' | 'error';

export type CalloutProps = {
  /** The tone. Its words carry the meaning, never its colour alone. */
  status?: CalloutStatus;
  title?: ReactNode;
  /**
   * Decorative. Left out, a `low` callout shows its status glyph (info, check, warning or error); pass `null` for
   * none. A `high` callout shows only the icon you pass.
   */
  icon?: ReactNode;
  children?: ReactNode;
  /** One action beside the message, such as a text or tonal Button. */
  action?: ReactNode;
  /**
   * Announces the message when it appears: `polite` (a status) or `assertive` (an alert, for
   * errors that block the task). Left out, the callout is static content.
   */
  announce?: 'polite' | 'assertive';
  /**
   * `high` (the default) fills the status container; `low` is a pale wash of the status colour with on-surface words
   * and a start-edge bar in the status colour, for a message that must not be the loudest thing on the page.
   */
  emphasis?: 'high' | 'low';
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const roles = { polite: 'status', assertive: 'alert' } as const;

const statusGlyphs: Record<CalloutStatus, string> = { neutral: iconInfo, success: iconCheck, warning: iconWarning, error: iconError };

function StatusGlyph({ status }: { status: CalloutStatus }) {
  return (
    <svg viewBox={iconViewBox} fill="currentColor">
      <path d={statusGlyphs[status]} />
    </svg>
  );
}

/** An inline message on a tonal container: a note, a result, a warning or an error. */
export function Callout({ status = 'neutral', title, icon, children, action, announce, emphasis = 'high', className, ref }: CalloutProps) {
  const shownIcon = icon === undefined && emphasis === 'low' ? <StatusGlyph status={status} /> : icon;
  return (
    <div ref={ref} role={announce && roles[announce]} className={cx('kit-callout', className)} data-status={status} data-emphasis={emphasis}>
      {shownIcon && (
        <span className="kit-callout__icon" aria-hidden="true">
          {shownIcon}
        </span>
      )}
      <div className="kit-callout__main">
        <div className="kit-callout__content">
          {title && <p className="kit-callout__title">{title}</p>}
          {children && <div className="kit-callout__body">{children}</div>}
        </div>
        {action && (
          <div className="kit-callout__action-row">
            <div className="kit-callout__action">{action}</div>
          </div>
        )}
      </div>
    </div>
  );
}
