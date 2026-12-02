import type { FocusPort } from '../ports';
import type { InputHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { FieldError, Label, Text } from 'react-aria-components';
import { cx } from './cx';

/** A part's own class names, written out in full by each component (they are part of its contract). */
export type FieldClasses = { label: string; required: string; description: string; error: string };

/**
 * Shared parts of the filled fields (TextField, TextArea, Select, RadioGroup). Each part carries
 * the shared `kit-field__*` class and the component's own class.
 */
export function FieldLabel({
  classes,
  children,
  isRequired,
  requiredLabel,
}: {
  classes: FieldClasses;
  children: ReactNode;
  isRequired?: boolean;
  requiredLabel: string;
}) {
  return (
    <Label className={cx('kit-field__label', classes.label)}>
      {children}
      {isRequired && ' '}
      {isRequired && (
        <span className={cx('kit-field__required', classes.required)} role="img" aria-label={requiredLabel}>
          *
        </span>
      )}
    </Label>
  );
}

export function FieldSupport({ classes, description, error }: { classes: FieldClasses; description?: ReactNode; error?: ReactNode }) {
  return (
    <>
      {description && (
        <Text slot="description" className={cx('kit-field__description', classes.description)}>
          {description}
        </Text>
      )}
      <FieldError className={cx('kit-field__error', classes.error)}>{error}</FieldError>
    </>
  );
}

/** The whole padded container is the pointer target: a press anywhere on it focuses the control. */
export function focusFromContainer(event: MouseEvent<HTMLElement>, control: HTMLElement | null, focus: FocusPort) {
  if (!focus.pressFocuses(control, event.target)) return;
  event.preventDefault();
  focus.moveTo(control);
}

/**
 * How a field is named: a visible `label`, or, when the label sits outside the field (a heading or a
 * shared row label), `aria-labelledby` or `aria-label` with no label drawn inside the container.
 */
export type FieldNaming =
  | { label: ReactNode; 'aria-label'?: string; 'aria-labelledby'?: string }
  | { label?: undefined; 'aria-label': string; 'aria-labelledby'?: string }
  | { label?: undefined; 'aria-label'?: string; 'aria-labelledby': string };


/** Native typing hints forwarded to the input: mobile keyboard capitals, autocorrect and spellcheck. */
export type TextInputHints = Pick<InputHTMLAttributes<HTMLInputElement>, 'autoCapitalize' | 'autoCorrect' | 'spellCheck'>;
