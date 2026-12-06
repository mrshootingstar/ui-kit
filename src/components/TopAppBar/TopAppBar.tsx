import type { CSSProperties, ReactNode, Ref } from 'react';
import { Heading } from 'react-aria-components';
import { cx } from '../../internal';

export type TopAppBarProps = {
  /** The screen's title, as its heading unless `titleAs` is `label`. */
  title: ReactNode;
  headingLevel?: 1 | 2;
  /** `label` shows the title as plain text, not a heading, for a page that has its own h1. */
  titleAs?: 'heading' | 'label';
  /** A bar narrower than this, such as "24rem", hides its title instead of shortening it; the title stays in the accessibility tree. */
  hideTitleBelow?: `${number}rem`;
  /** One navigation action before the title, such as a back or menu IconButton. */
  leading?: ReactNode;
  /** Actions after the title, such as IconButtons or a Menu. */
  actions?: ReactNode;
  /**
   * The title wraps onto more lines and the bar grows with it, instead of ending in an ellipsis; for large text
   * on a phone. A bar under 20rem wide gives the title its own row under the navigation and actions.
   */
  titleWrap?: boolean;
  className?: string;
  ref?: Ref<HTMLElement>;
};

/** The bar at the top of a screen: an optional navigation action, the title and the screen's actions. */
export function TopAppBar({ title, headingLevel = 1, titleAs = 'heading', hideTitleBelow, leading, actions, titleWrap, className, ref }: TopAppBarProps) {
  const style = hideTitleBelow ? ({ '--_kit-top-app-bar-hide-title-below': hideTitleBelow } as CSSProperties) : undefined;
  return (
    <header ref={ref} className={cx('kit-top-app-bar', className)} style={style} data-title-wrap={titleWrap || undefined} data-hide-title={hideTitleBelow ? '' : undefined}>
      {leading && <div className="kit-top-app-bar__leading">{leading}</div>}
      {titleAs === 'label' ? (
        <div className="kit-top-app-bar__title">{title}</div>
      ) : (
        <Heading level={headingLevel} className="kit-top-app-bar__title">
          {title}
        </Heading>
      )}
      {actions && <div className="kit-top-app-bar__actions">{actions}</div>}
    </header>
  );
}
