import type { ReactNode, Ref } from 'react';
import { Switch as AriaSwitch } from 'react-aria-components';
import { cx, Mark } from '../../internal';

export type SwitchProps = {
  /** The visible label; the whole row is the target. */
  children: ReactNode;
  isSelected?: boolean;
  defaultSelected?: boolean;
  onChange?: (isSelected: boolean) => void;
  isDisabled?: boolean;
  /** Form field name and submitted value. */
  name?: string;
  value?: string;
  id?: string;
  className?: string;
  ref?: Ref<HTMLLabelElement>;
};

/** A setting that takes effect at once. The label comes first, the track at the row's end. */
export function Switch({ children, className, ...rest }: SwitchProps) {
  return (
    <AriaSwitch {...rest} className={cx('kit-switch', className)}>
      {({ isSelected }) => (
        <>
          <span className="kit-switch__label">{children}</span>
          <span className="kit-switch__track">
            <span className="kit-switch__handle">{isSelected && <Mark kind="check" className="kit-switch__icon" />}</span>
          </span>
        </>
      )}
    </AriaSwitch>
  );
}
