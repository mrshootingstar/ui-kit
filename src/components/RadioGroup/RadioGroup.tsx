import type { ReactNode, Ref } from 'react';
import { Radio, RadioGroup as AriaRadioGroup } from 'react-aria-components';
import { cx, FieldLabel, FieldSupport, type FieldClasses } from '../../internal';

const fieldClasses: FieldClasses = {
  label: 'kit-radio-group__label',
  required: 'kit-radio-group__required',
  description: 'kit-radio-group__description',
  error: 'kit-radio-group__error',
};

export type RadioGroupProps = {
  label: ReactNode;
  /** The chosen item's `value`; `null` when none is chosen. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string) => void;
  orientation?: 'vertical' | 'horizontal';
  isDisabled?: boolean;
  isRequired?: boolean;
  isInvalid?: boolean;
  /** Form field name. */
  name?: string;
  id?: string;
  description?: ReactNode;
  error?: ReactNode;
  /** The choices, as `RadioGroup.Item` elements. */
  children: ReactNode;
  /** Text alternative for the required asterisk; translate it with the rest of the UI. */
  requiredLabel?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

function RadioGroupRoot({ label, description, error, children, requiredLabel = 'required', className, isInvalid, ...rest }: RadioGroupProps) {
  return (
    <AriaRadioGroup {...rest} isInvalid={isInvalid || Boolean(error) || undefined} className={cx('kit-radio-group', className)}>
      <FieldLabel classes={fieldClasses} isRequired={rest.isRequired} requiredLabel={requiredLabel}>
        {label}
      </FieldLabel>
      <div className="kit-radio-group__items">{children}</div>
      <FieldSupport classes={fieldClasses} description={description} error={error} />
    </AriaRadioGroup>
  );
}

export type RadioGroupItemProps = {
  /** The value the group reports when this item is chosen. */
  value: string;
  children: ReactNode;
  /**
   * Something small before the label, such as a preview picture. It is decoration: the label
   * stays the option's accessible name, so give pictures an empty `alt`.
   */
  leading?: ReactNode;
  isDisabled?: boolean;
  id?: string;
  className?: string;
  ref?: Ref<HTMLLabelElement>;
};

/** One choice of a RadioGroup; the whole row is the target. */
function RadioGroupItem({ children, leading, className, ...rest }: RadioGroupItemProps) {
  return (
    <Radio {...rest} className={cx('kit-radio', className)}>
      <span className="kit-radio__control">
        <span className="kit-radio__dot" />
      </span>
      {leading !== undefined && (
        <span className="kit-radio__leading" aria-hidden="true">
          {leading}
        </span>
      )}
      <span className="kit-radio__label">{children}</span>
    </Radio>
  );
}

/** An exclusive choice among a few options. */
export const RadioGroup = /*#__PURE__*/ Object.assign(RadioGroupRoot, { Item: RadioGroupItem });
