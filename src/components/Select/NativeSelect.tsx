import { useId, useRef, type ChangeEvent, type ReactNode, type Ref } from 'react';
import { cx, type FieldNaming, focusFromContainer, Mark } from '../../internal';
import { browserFocus, browserPicker } from '../../adapters';
import { fieldClasses } from './fieldClasses';

/**
 * A filled field around a real `<select>` of `NativeSelect.Option`s, so phones open their own picker.
 * Name it with `label`, `aria-label` or `aria-labelledby`. It imports no listbox or popover code, so a
 * route that uses it carries only this field (#85).
 */
export type NativeSelectProps = FieldNaming & {
  /** The options, as `Select.Option` elements. */
  children: ReactNode;
  /** The chosen option's `value`. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  description?: ReactNode;
  error?: ReactNode;
  isDisabled?: boolean;
  isRequired?: boolean;
  isInvalid?: boolean;
  /** Form field name. */
  name?: string;
  id?: string;
  /** Text alternative for the required asterisk; translate it with the rest of the UI. */
  requiredLabel?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const flag = (on: boolean | undefined) => (on ? 'true' : undefined);

/** A real `<select>` in the filled field. Its markup uses only kit classes and data hooks, so plain DOM can reproduce it. */
export function NativeSelectField({
  label,
  description,
  error,
  children,
  value,
  defaultValue,
  onChange,
  isDisabled,
  isRequired,
  isInvalid,
  name,
  id,
  requiredLabel,
  className,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: NativeSelectProps & { requiredLabel: string }) {
  const ownId = useId();
  const selectId = id ?? ownId;
  const descriptionId = `${selectId}-description`;
  const errorId = `${selectId}-error`;
  const invalid = Boolean(isInvalid || error);
  const describedBy = [description ? descriptionId : '', invalid && error ? errorId : ''].filter(Boolean).join(' ') || undefined;
  const selectRef = useRef<HTMLSelectElement>(null);

  return (
    <div
      ref={ref}
      className={cx('kit-select', 'kit-field', className)}
      data-native="true"
      data-disabled={flag(isDisabled)}
      data-invalid={flag(invalid)}
      data-required={flag(isRequired)}
    >
      <div
        className={cx('kit-select__container', 'kit-field__container')}
        onMouseDown={(event) => {
          if (event.target === selectRef.current) return;
          focusFromContainer(event, selectRef.current, browserFocus);
          if (!isDisabled) browserPicker.open(selectRef.current);
        }}
      >
        {label !== undefined && (
          <label className={cx('kit-field__label', fieldClasses.label)} htmlFor={selectId}>
            {label}
            {isRequired && ' '}
            {isRequired && (
              <span className={cx('kit-field__required', fieldClasses.required)} role="img" aria-label={requiredLabel}>
                *
              </span>
            )}
          </label>
        )}
        <div className="kit-select__trigger">
          <select
            ref={selectRef}
            id={selectId}
            className="kit-select__native"
            name={name}
            value={value}
            defaultValue={defaultValue}
            onChange={onChange && ((event: ChangeEvent<HTMLSelectElement>) => onChange(event.target.value))}
            disabled={isDisabled}
            required={isRequired}
            aria-invalid={invalid || undefined}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={describedBy}
          >
            {children}
          </select>
          <Mark kind="chevron" className="kit-select__chevron" />
        </div>
      </div>
      {description && (
        <div id={descriptionId} className={cx('kit-field__description', fieldClasses.description)}>
          {description}
        </div>
      )}
      {invalid && error && (
        <div id={errorId} className={cx('kit-field__error', fieldClasses.error)}>
          {error}
        </div>
      )}
    </div>
  );
}

function NativeSelectRoot({ requiredLabel = 'required', ...props }: NativeSelectProps) {
  return <NativeSelectField {...props} requiredLabel={requiredLabel} />;
}

export type SelectOptionProps = {
  /** The option's value, reported by the native select's `onChange`. */
  value: string;
  children: string;
  isDisabled?: boolean;
  /** The language of the option's text, such as "de" in a language picker (WCAG 3.1.2). */
  lang?: string;
};

/** One option of a NativeSelect (or of `Select native`): a real `<option>`, drawn by the platform's picker. */
export function SelectOption({ value, children, isDisabled, lang }: SelectOptionProps) {
  return (
    <option value={value} disabled={isDisabled} lang={lang}>
      {children}
    </option>
  );
}

export const NativeSelect = /*#__PURE__*/ Object.assign(NativeSelectRoot, { Option: SelectOption });
