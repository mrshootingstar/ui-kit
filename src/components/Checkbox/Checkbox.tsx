import type { ReactNode, Ref } from 'react';
import { Checkbox as AriaCheckbox } from 'react-aria-components';
import { cx, Mark } from '../../internal';

export type CheckboxProps = {
  /** The visible label; the whole row is the target. */
  children: ReactNode;
  isSelected?: boolean;
  defaultSelected?: boolean;
  onChange?: (isSelected: boolean) => void;
  /** Neither on nor off, such as a parent of mixed children. */
  isIndeterminate?: boolean;
  isDisabled?: boolean;
  isRequired?: boolean;
  isInvalid?: boolean;
  /** Form field name and submitted value. */
  name?: string;
  value?: string;
  id?: string;
  className?: string;
  ref?: Ref<HTMLLabelElement>;
};

/** An independent yes/no choice. */
export function Checkbox({ children, className, ...rest }: CheckboxProps) {
  return (
    <AriaCheckbox {...rest} className={cx('kit-checkbox', className)}>
      {({ isSelected, isIndeterminate }) => (
        <>
          <span className="kit-checkbox__box">
            {(isSelected || isIndeterminate) && <Mark kind={isIndeterminate ? 'dash' : 'check'} className="kit-checkbox__mark" />}
          </span>
          <span className="kit-checkbox__label">{children}</span>
        </>
      )}
    </AriaCheckbox>
  );
}
