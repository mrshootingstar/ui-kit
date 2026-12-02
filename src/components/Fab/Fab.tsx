import type { ReactNode, Ref } from 'react';
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from 'react-aria-components';
import { cx } from '../../internal';

type Restyled = 'className' | 'children' | 'style';

export type FabProps = Omit<AriaButtonProps, Restyled> & {
  /** The glyph before the label, such as an `Icon`. It is decorative; the label names the button. */
  icon: ReactNode;
  /** The visible label, which names the button. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
};

/**
 * An extended floating action button: the screen's one primary action, an icon and a label on a
 * raised container with the house corner. Placing it (such as fixed at the bottom end) is the layout's job.
 */
export function Fab({ icon, children, className, ...rest }: FabProps) {
  return (
    <AriaButton {...rest} className={cx('kit-fab', className)}>
      <span className="kit-fab__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="kit-fab__label">{children}</span>
    </AriaButton>
  );
}
