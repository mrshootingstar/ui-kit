import { useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react';
import { TextArea as AriaTextArea, TextField as AriaTextField } from 'react-aria-components';
import { cx, FieldLabel, FieldSupport, type FieldClasses, type FieldNaming, focusFromContainer, type TextInputHints, useControlledSelection } from '../../internal';
import { browserFocus, browserTextSelection } from '../../adapters';

const fieldClasses: FieldClasses = {
  label: 'kit-text-area__label',
  required: 'kit-text-area__required',
  description: 'kit-text-area__description',
  error: 'kit-text-area__error',
};

/** A selection in the text, as UTF-16 offsets into the value: a caret when `start` equals `end`. */
export type TextAreaSelection = { start: number; end: number };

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
  /** Visible lines before the field scrolls or the reader resizes it; with `autoGrow`, the fewest lines it shows. */
  rows?: number;
  /**
   * Grow with the text, or with the placeholder while empty, instead of scrolling: at large text sizes and in
   * narrow columns nothing is cut off. The reader can no longer drag its size.
   */
  autoGrow?: boolean;
  /** With `autoGrow`, the most lines it grows to before it scrolls; no limit by default. */
  maxRows?: number;
  /** Text alternative for the required asterisk; translate it with the rest of the UI. */
  requiredLabel?: string;
  /**
   * The selection in the text area. Each change is selected in the field; set it in the same update as `value`
   * when an edit moves it, such as wrapping the selection in markup.
   */
  selection?: TextAreaSelection;
  /** Reports the reader's selection while the field has focus: on selecting, on caret moves by keyboard or pointer, and on typing. */
  onSelectionChange?: (selection: TextAreaSelection) => void;
  /** Each change to `selection` after the first render also moves focus back to the field, such as after a toolbar press. */
  focusOnSelect?: boolean;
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
  autoGrow = false,
  maxRows,
  requiredLabel = 'required',
  className,
  isInvalid,
  autoCapitalize,
  autoCorrect,
  spellCheck,
  selection,
  onSelectionChange,
  focusOnSelect,
  ...rest
}: TextAreaProps) {
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const onSelect = useControlledSelection(areaRef, { selection, onSelectionChange, focusOnSelect }, { selection: browserTextSelection, focus: browserFocus });
  const [typed, setTyped] = useState(rest.defaultValue ?? '');
  const text = rest.value ?? typed;
  const onChange = (next: string) => {
    setTyped(next);
    rest.onChange?.(next);
  };
  const area = (
    <AriaTextArea
      ref={areaRef}
      className="kit-text-area__input"
      placeholder={placeholder}
      rows={rows}
      autoCapitalize={autoCapitalize}
      autoCorrect={autoCorrect}
      spellCheck={spellCheck}
      onSelect={onSelect}
    />
  );

  return (
    <AriaTextField {...rest} onChange={onChange} isInvalid={isInvalid || Boolean(error) || undefined} className={cx('kit-text-area', 'kit-field', className)}>
      <div className={cx('kit-text-area__container', 'kit-field__container')} onMouseDown={(event) => focusFromContainer(event, areaRef.current, browserFocus)}>
        {label !== undefined && (
          <FieldLabel classes={fieldClasses} isRequired={rest.isRequired} requiredLabel={requiredLabel}>
            {label}
          </FieldLabel>
        )}
        {autoGrow ? (
          <div className="kit-text-area__grow" style={maxRows ? ({ '--_kit-text-area-max-rows': maxRows } as CSSProperties) : undefined}>
            {area}
            {/* The same text, hidden, sizes the shared grid cell: the field is as tall as its text or placeholder. */}
            <span className="kit-text-area__mirror" aria-hidden="true">
              {`${text || placeholder || ''} `}
            </span>
          </div>
        ) : (
          area
        )}
      </div>
      <FieldSupport classes={fieldClasses} description={description} error={error} />
    </AriaTextField>
  );
}
