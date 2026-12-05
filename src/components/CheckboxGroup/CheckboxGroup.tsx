import type { ReactNode, Ref } from 'react';
import { CheckboxGroup as AriaCheckboxGroup } from 'react-aria-components';
import { cx, FieldLabel, FieldSupport, type FieldClasses } from '../../internal';

const fieldClasses: FieldClasses = {
  label: 'kit-checkbox-group__label',
  required: 'kit-checkbox-group__required',
  description: 'kit-checkbox-group__description',
  error: 'kit-checkbox-group__error',
};

export type CheckboxGroupProps = {
  /** The group's visible label and accessible name, in the same type role as a RadioGroup's. */
  label: ReactNode;
  /** The chosen items' `value`s. */
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  orientation?: 'vertical' | 'horizontal';
  isDisabled?: boolean;
  isRequired?: boolean;
  isInvalid?: boolean;
  /** Form field name. */
  name?: string;
  id?: string;
  description?: ReactNode;
  error?: ReactNode;
  /** The choices, as kit `Checkbox` elements, each with a `value` (and an optional `description`). */
  children: ReactNode;
  /** Text alternative for the required asterisk; translate it with the rest of the UI. */
  requiredLabel?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/** Several independent choices under one label: the label names the group, and its description describes it. */
export function CheckboxGroup({ label, description, error, children, requiredLabel = 'required', className, isInvalid, orientation = 'vertical', ...rest }: CheckboxGroupProps) {
  return (
    <AriaCheckboxGroup {...rest} isInvalid={isInvalid || Boolean(error) || undefined} className={cx('kit-checkbox-group', className)} data-orientation={orientation}>
      <FieldLabel classes={fieldClasses} isRequired={rest.isRequired} requiredLabel={requiredLabel}>
        {label}
      </FieldLabel>
      <div className="kit-checkbox-group__items">{children}</div>
      <FieldSupport classes={fieldClasses} description={description} error={error} />
    </AriaCheckboxGroup>
  );
}
