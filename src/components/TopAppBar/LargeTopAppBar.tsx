import type { CSSProperties, ReactNode, Ref } from 'react';
import { Heading } from 'react-aria-components';
import { cx, useCollapsingBand } from '../../internal';
import { browserScroll } from '../../adapters';

export type LargeTopAppBarProps = {
  /** The screen's title, as its heading, large in the band below the bar row. */
  title: ReactNode;
  headingLevel?: 1 | 2;
  /** One navigation action before the title, such as a back or menu IconButton. */
  leading?: ReactNode;
  /** Actions at the bar row's end, such as IconButtons or a Menu. */
  actions?: ReactNode;
  className?: string;
  ref?: Ref<HTMLElement>;
};

/**
 * The bar at the top of a main screen with a large title in a band below the bar row. It sticks to
 * the top of its scrolling ancestor; as the content scrolls, the band slides under the row, and once
 * it is gone the row shows the title at the small size.
 */
export function LargeTopAppBar({ title, headingLevel = 1, leading, actions, className, ref }: LargeTopAppBarProps) {
  const { barRef, bandRef, collapsed, bandSize } = useCollapsingBand<HTMLDivElement, HTMLDivElement>(browserScroll);
  const style = { '--_kit-large-top-app-bar-band': `${bandSize}px` } as CSSProperties;
  return (
    <header ref={ref} className={cx('kit-large-top-app-bar', className)} data-collapsed={collapsed || undefined} style={style}>
      <div ref={barRef} className="kit-top-app-bar kit-large-top-app-bar__bar">
        {leading && <div className="kit-top-app-bar__leading">{leading}</div>}
        <span className="kit-top-app-bar__title kit-large-top-app-bar__compact-title" aria-hidden="true">
          {title}
        </span>
        {actions && <div className="kit-top-app-bar__actions">{actions}</div>}
      </div>
      <div ref={bandRef} className="kit-large-top-app-bar__band">
        <Heading level={headingLevel} className="kit-large-top-app-bar__title">
          {title}
        </Heading>
      </div>
    </header>
  );
}
