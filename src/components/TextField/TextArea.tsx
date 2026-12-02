import { useRef, type ReactNode, type Ref } from 'react';
import { TextArea as AriaTextArea, TextField as AriaTextField } from 'react-aria-components';
import { cx, FieldLabel, FieldSupport, type FieldClasses, type FieldNaming, focusFromContainer, type TextInputHints } from '../../internal';
import { browserFocus } from '../../adapters';

const fieldClasses: FieldClasses = {
  label: 'kit-text-area__label',
  required: 'kit-text-area__required',
  description: 'kit-text-area__description',
  error: 'kit-text-area__error',
};

/** Name the field with `label`, or with `aria-labelledby` or `aria-label` when its label sits outside the field. */
export type TextAreaProps = FieldNaming &
  TextInputHints & {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  isRequired?: boolean;
  isInvalid?: boolean;
  maxLength?: number;
  /** Form field name. */
  name?: string;
  id?: string;
  description?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  /** Visible lines before the field scrolls or the reader resizes it. */
  rows?: number;
  /** Text alternative for the required asterisk; translate it with the rest of the UI. */
  requiredLabel?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/** A filled, multi-line text field: the TextField look with a resizable text area. */
export function TextArea({
  label,
  description,
  error,
  placeholder,
  rows = 3,
  requiredLabel = 'required',
  className,
  isInvalid,
  autoCapitalize,
  autoCorrect,
  spellCheck,
  ...rest
}: TextAreaProps) {
  const areaRef = useRef<HTMLTextAreaElement>(null);

  return (
    <AriaTextField {...rest} isInvalid={isInvalid || Boolean(error) || undefined} className={cx('kit-text-area', 'kit-field', className)}>
      <div className={cx('kit-text-area__container', 'kit-field__container')} onMouseDown={(event) => focusFromContainer(event, areaRef.current, browserFocus)}>
        {label !== undefined && (
          <FieldLabel classes={fieldClasses} isRequired={rest.isRequired} requiredLabel={requiredLabel}>
            {label}
          </FieldLabel>
        )}
        <AriaTextArea
          ref={areaRef}
          className="kit-text-area__input"
          placeholder={placeholder}
          rows={rows}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          spellCheck={spellCheck}
        />
      </div>
      <FieldSupport classes={fieldClasses} description={description} error={error} />
    </AriaTextField>
  );
}
