import type { ReactNode, Ref } from 'react';
import { Heading } from 'react-aria-components';
import { cx } from '../../internal';

export type TopAppBarProps = {
  /** The screen's title, as its heading. */
  title: ReactNode;
  headingLevel?: 1 | 2;
  /** One navigation action before the title, such as a back or menu IconButton. */
  leading?: ReactNode;
  /** Actions after the title, such as IconButtons or a Menu. */
  actions?: ReactNode;
  className?: string;
  ref?: Ref<HTMLElement>;
};

/** The bar at the top of a screen: an optional navigation action, the title and the screen's actions. */
export function TopAppBar({ title, headingLevel = 1, leading, actions, className, ref }: TopAppBarProps) {
  return (
    <header ref={ref} className={cx('kit-top-app-bar', className)}>
      {leading && <div className="kit-top-app-bar__leading">{leading}</div>}
      <Heading level={headingLevel} className="kit-top-app-bar__title">
        {title}
      </Heading>
      {actions && <div className="kit-top-app-bar__actions">{actions}</div>}
    </header>
  );
}
