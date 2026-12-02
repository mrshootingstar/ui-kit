import { createContext, useContext, type ReactNode, type Ref } from 'react';
import { Separator, Toolbar as AriaToolbar } from 'react-aria-components';
import { cx } from '../../internal';

export type ToolbarOrientation = 'horizontal' | 'vertical';

export type ToolbarProps = {
  /** Names the group of tools for assistive technology (`aria-label`). */
  label: string;
  /** `horizontal` (the default): a row that wraps; `vertical`: a column. Sets which arrow keys move. */
  orientation?: ToolbarOrientation;
  id?: string;
  /** The tools: kit `IconButton`, `Button` (also its link form), `ConnectedButtonGroup`, and `Toolbar.Separator`. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const OrientationContext = createContext<ToolbarOrientation>('horizontal');

/**
 * A labelled group of tools that is one tab stop: Tab enters it once (at the last tool used),
 * arrow keys move between every tool inside, nested groups included, and Tab leaves it.
 */
function ToolbarRoot({ label, orientation = 'horizontal', children, className, ...rest }: ToolbarProps) {
  return (
    <AriaToolbar {...rest} aria-label={label} orientation={orientation} className={cx('kit-toolbar', className)}>
      <OrientationContext.Provider value={orientation}>{children}</OrientationContext.Provider>
    </AriaToolbar>
  );
}

export type ToolbarSeparatorProps = {
  className?: string;
  ref?: Ref<HTMLElement>;
};

/** A thin rule between groups of tools, across the toolbar's direction. */
function ToolbarSeparator({ className, ref }: ToolbarSeparatorProps) {
  const toolbar = useContext(OrientationContext);
  const orientation = toolbar === 'horizontal' ? 'vertical' : 'horizontal';
  return <Separator ref={ref} orientation={orientation} className={cx('kit-toolbar__separator', className)} data-orientation={orientation} />;
}

export const Toolbar = /*#__PURE__*/ Object.assign(ToolbarRoot, { Separator: ToolbarSeparator });
