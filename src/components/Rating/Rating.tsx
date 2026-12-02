import { useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { Radio, RadioGroup, VisuallyHidden } from 'react-aria-components';
import { browserFocus } from '../../adapters';
import { cx, FieldLabel, FieldSupport, type FieldClasses, type FieldNaming } from '../../internal';
import type { FocusPort } from '../../ports';

const fieldClasses: FieldClasses = {
  label: 'kit-rating__label',
  required: 'kit-rating__required',
  description: 'kit-rating__description',
  error: 'kit-rating__error',
};

const defaultValueText = (n: number, max: number) => `${n} of ${max}`;

/** Name the rating with `label`, or with `aria-labelledby` or `aria-label` when its label sits elsewhere. */
export type RatingProps = FieldNaming & {
  /** How many choices the row holds. Default 5. */
  max?: number;
  /** The chosen value, 1 to `max`; `null` when none is chosen. */
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number) => void;
  /** The glyph of an unchosen item, such as an outlined shape. */
  icon: ReactNode;
  /** The glyph of a chosen item (and of every item up to it), such as the same shape filled. */
  selectedIcon: ReactNode;
  /** Each item's name, and the visible value text: default `${n} of ${max}`. Translate it with the rest of the UI. */
  valueText?: (n: number, max: number) => string;
  /** Shows the current value's text beside the row. */
  showValue?: boolean;
  description?: ReactNode;
  error?: ReactNode;
  isInvalid?: boolean;
  isDisabled?: boolean;
  /** Shows a stored rating: focusable and readable, but it cannot change. */
  isReadOnly?: boolean;
  isRequired?: boolean;
  /** Text alternative for the required asterisk; translate it with the rest of the UI. */
  requiredLabel?: string;
  /** Form field name. */
  name?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/** Home and End jump to the first and last item; React Aria's radio group handles only the arrow keys. */
function jumpToEnds(event: KeyboardEvent, max: number, inputs: Array<HTMLInputElement | null>, focus: FocusPort, choose?: (n: number) => void) {
  const n = event.key === 'Home' ? 1 : event.key === 'End' ? max : undefined;
  if (n === undefined) return;
  event.preventDefault();
  focus.moveTo(inputs[n - 1] ?? null);
  choose?.(n);
}

/**
 * A row of `max` icon choices, such as a star rating, on React Aria `RadioGroup` (horizontal).
 * Items up to the value show `selectedIcon`, the rest `icon`; hovering an item previews the value.
 */
export function Rating({
  label,
  max = 5,
  value,
  defaultValue = null,
  onChange,
  icon,
  selectedIcon,
  valueText = defaultValueText,
  showValue,
  description,
  error,
  isInvalid,
  isDisabled,
  isReadOnly,
  requiredLabel = 'required',
  className,
  ...rest
}: RatingProps) {
  const [ownValue, setOwnValue] = useState(defaultValue);
  const [hovered, setHovered] = useState<number | null>(null);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const current = value === undefined ? ownValue : value;
  const isFixed = isDisabled || isReadOnly;
  const preview = isFixed ? null : hovered;
  const shown = preview ?? current ?? 0;

  const choose = (n: number) => {
    if (value === undefined) setOwnValue(n);
    onChange?.(n);
  };

  return (
    <RadioGroup
      {...rest}
      orientation="horizontal"
      value={current === null ? null : String(current)}
      onChange={(next) => choose(Number(next))}
      isInvalid={isInvalid || Boolean(error) || undefined}
      isDisabled={isDisabled}
      isReadOnly={isReadOnly}
      className={cx('kit-rating', className)}
    >
      {label !== undefined && (
        <FieldLabel classes={fieldClasses} isRequired={rest.isRequired} requiredLabel={requiredLabel}>
          {label}
        </FieldLabel>
      )}
      <div
        className="kit-rating__row"
        onKeyDown={(event) => {
          if (!isDisabled) jumpToEnds(event, max, inputs.current, browserFocus, isReadOnly ? undefined : choose);
        }}
      >
        <div className="kit-rating__items">
          {Array.from({ length: max }, (_, index) => {
            const n = index + 1;
            const isFilled = n <= shown;
            return (
              <Radio
                key={n}
                value={String(n)}
                inputRef={(node) => {
                  inputs.current[index] = node;
                }}
                onHoverStart={() => setHovered(n)}
                onHoverEnd={() => setHovered((last) => (last === n ? null : last))}
                className="kit-rating__item"
                data-filled={isFilled || undefined}
                data-preview={(preview !== null && isFilled) || undefined}
              >
                <span className="kit-rating__icon" aria-hidden="true">
                  {isFilled ? selectedIcon : icon}
                </span>
                <VisuallyHidden>{valueText(n, max)}</VisuallyHidden>
              </Radio>
            );
          })}
        </div>
        {/* The checked item already carries this text as its name, so screen readers skip the copy. */}
        {showValue && current !== null && (
          <span className="kit-rating__value" aria-hidden="true">
            {valueText(current, max)}
          </span>
        )}
      </div>
      <FieldSupport classes={fieldClasses} description={description} error={error} />
    </RadioGroup>
  );
}
