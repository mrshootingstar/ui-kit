import { useId, useRef, type ReactNode, type Ref } from 'react';
import { Input, TextField as AriaTextField, type TextFieldProps as AriaTextFieldProps } from 'react-aria-components';
import { cx, FieldLabel, FieldSupport, type FieldClasses, type FieldNaming, focusFromContainer, type TextInputHints } from '../../internal';
import { browserFocus } from '../../adapters';

const fieldClasses: FieldClasses = {
  label: 'kit-text-field__label',
  required: 'kit-text-field__required',
  description: 'kit-text-field__description',
  error: 'kit-text-field__error',
};

/** Name the field with `label`, or with `aria-labelledby` or `aria-label` when its label sits outside the field. */
export type TextFieldProps = Omit<AriaTextFieldProps, 'className' | 'children' | 'style' | 'aria-label' | 'aria-labelledby' | keyof TextInputHints> &
  FieldNaming &
  TextInputHints & {
  description?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  /** Fixed text before the value inside the field, such as a calling code; it also describes the input. */
  prefix?: ReactNode;
  /**
   * One IconButton on the trailing edge, inside the filled container and after the input in focus
   * order, such as a show-password toggle with `aria-pressed`. Disable it with the field.
   */
  trailing?: ReactNode;
  /** Text alternative for the required asterisk; translate it with the rest of the UI. */
  requiredLabel?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

export function TextField({
  label,
  description,
  error,
  placeholder,
  prefix,
  trailing,
  requiredLabel = 'required',
  className,
  isInvalid,
  autoCapitalize,
  autoCorrect,
  spellCheck,
  ...rest
}: TextFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const prefixId = useId();
  const describedBy = [prefix !== undefined && prefixId, rest['aria-describedby']].filter(Boolean).join(' ') || undefined;
  const input = (
    <Input
      ref={inputRef}
      className="kit-text-field__input"
      placeholder={placeholder}
      autoCapitalize={autoCapitalize}
      autoCorrect={autoCorrect}
      spellCheck={spellCheck}
    />
  );

  const container = (
    <div className={cx('kit-text-field__container', 'kit-field__container')} onMouseDown={(event) => focusFromContainer(event, inputRef.current, browserFocus)}>
      {label !== undefined && (
        <FieldLabel classes={fieldClasses} isRequired={rest.isRequired} requiredLabel={requiredLabel}>
          {label}
        </FieldLabel>
      )}
      {prefix === undefined ? (
        input
      ) : (
        <div className="kit-text-field__row">
          <span id={prefixId} className="kit-text-field__prefix">
            {prefix}
          </span>
          {input}
        </div>
      )}
    </div>
  );

  return (
    <AriaTextField {...rest} aria-describedby={describedBy} isInvalid={isInvalid || Boolean(error) || undefined} className={cx('kit-text-field', 'kit-field', className)}>
      {trailing === undefined ? (
        container
      ) : (
        // The action sits beside the container, not in it, so its focus never drives the field's own focus indicator.
        <div className="kit-text-field__frame">
          {container}
          <div className="kit-text-field__trailing">{trailing}</div>
        </div>
      )}
      <FieldSupport classes={fieldClasses} description={description} error={error} />
    </AriaTextField>
  );
}
