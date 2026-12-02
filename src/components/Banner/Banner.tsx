import type { ReactNode } from 'react';
import { cx } from '../../internal';
import { Callout, type CalloutProps } from '../Callout';

export type BannerProps = CalloutProps & {
  /** A dismiss control at the far end, such as an `IconButton` with a close icon; the app removes the banner. */
  closeAction?: ReactNode;
};

/**
 * A full-width message under a page title: a Callout with an optional dismiss control after its one
 * action. Give it an `icon` and words; the tone is never carried by colour alone.
 */
export function Banner({ action, closeAction, className, ...rest }: BannerProps) {
  const actions =
    action || closeAction ? (
      <>
        {action}
        {closeAction && <span className="kit-banner__close">{closeAction}</span>}
      </>
    ) : undefined;
  return <Callout {...rest} action={actions} className={cx('kit-banner', className)} />;
}
