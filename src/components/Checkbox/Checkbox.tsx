import { useId, useState, type ReactNode, type Ref } from 'react';
import { Checkbox as AriaCheckbox } from 'react-aria-components';
import { cx, Mark } from '../../internal';

export type CheckboxProps = {
  /** The visible label; the whole row is the target. */
  children: ReactNode;
  /** A second line under the label explaining the choice, tied by `aria-describedby`; it stays readable when disabled. */
  description?: ReactNode;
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

/**
 * An independent yes/no choice. With `description`, a column holds the checkbox and the line under it;
 * `className` and `ref` stay on the checkbox.
 */
export function Checkbox({ children, description, className, ...rest }: CheckboxProps) {
  const descriptionId = useId();
  // Only a mark a person puts there is drawn in, never one that is there on load.
  const [wasPressed, setWasPressed] = useState(false);
  const change = (isSelected: boolean) => {
    setWasPressed(true);
    rest.onChange?.(isSelected);
  };
  const hasDescription = description != null && description !== false && description !== '';
  const checkbox = (
    <AriaCheckbox {...rest} onChange={change} aria-describedby={hasDescription ? descriptionId : undefined} className={cx('kit-checkbox', className)}>
      {({ isSelected, isIndeterminate }) => (
        <>
          <span className="kit-checkbox__box" data-drawn={wasPressed || undefined}>
            {(isSelected || isIndeterminate) && <Mark kind={isIndeterminate ? 'dash' : 'check'} className="kit-checkbox__mark" />}
          </span>
          <span className="kit-checkbox__label">{children}</span>
        </>
      )}
    </AriaCheckbox>
  );
  if (!hasDescription) return checkbox;
  return (
    <div className="kit-checkbox-field" data-disabled={rest.isDisabled || undefined}>
      {checkbox}
      <span id={descriptionId} className="kit-checkbox-field__description">
        {description}
      </span>
    </div>
  );
}
