import type { ReactNode } from 'react';
import { Tooltip as AriaTooltip, TooltipTrigger } from 'react-aria-components';
import { cx } from '../../internal';

export type TooltipPlacement = 'top' | 'bottom' | 'start' | 'end';

export type TooltipProps = {
  /** A short description of the control. It never holds the control's only name or anything interactive. */
  label: ReactNode;
  /** The control it describes: a kit Button, IconButton or another React Aria focusable element. */
  children: ReactNode;
  placement?: TooltipPlacement;
  /** Milliseconds of hover before it shows; keyboard focus shows it at once. */
  delay?: number;
  className?: string;
};

/** A plain tooltip shown on hover and keyboard focus, hidden with Escape. */
export function Tooltip({ label, children, placement = 'top', delay, className }: TooltipProps) {
  return (
    <TooltipTrigger delay={delay}>
      {children}
      <AriaTooltip placement={placement} className={cx('kit-tooltip', className)}>
        {label}
      </AriaTooltip>
    </TooltipTrigger>
  );
}
