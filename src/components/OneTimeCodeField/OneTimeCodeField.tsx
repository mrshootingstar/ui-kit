import { useRef, useState, type ReactNode, type Ref } from 'react';
import type { FieldNaming } from '../../internal';
import { cx } from '../../internal';
import { TextField } from '../TextField';
import { codeDigits } from './digits';

/** Name the field with `label`, or with `aria-labelledby` or `aria-label` when its label sits outside it. */
export type OneTimeCodeFieldProps = FieldNaming & {
  /** How many digits the code has. */
  length: number;
  /** The digits entered so far. */
  value?: string;
  defaultValue?: string;
  /** Called with the digits after each edit; other characters are dropped and the code is cut to `length`. */
  onChange?: (code: string) => void;
  /** Called once each time the code reaches `length` digits. */
  onComplete?: (code: string) => void;
  description?: ReactNode;
  error?: ReactNode;
  isRequired?: boolean;
  isDisabled?: boolean;
  autoFocus?: boolean;
  name?: string;
  /** Text alternative for the required asterisk; translate it with the rest of the UI. */
  requiredLabel?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * One filled field for a short numeric code sent by text message or email: the platform's one-time-code
 * autofill and a numeric keyboard, and pasted codes keep only their digits, so "123-456" fills it.
 */
export function OneTimeCodeField({ length, value, defaultValue = '', onChange, onComplete, className, ...rest }: OneTimeCodeFieldProps) {
  const [inner, setInner] = useState(() => codeDigits(defaultValue, length));
  const code = value === undefined ? inner : codeDigits(value, length);
  const completed = useRef(code.length === length ? code : null);
  const change = (text: string) => {
    const next = codeDigits(text, length);
    if (value === undefined) setInner(next);
    onChange?.(next);
    if (next.length === length && completed.current !== next) {
      completed.current = next;
      onComplete?.(next);
    } else if (next.length < length) completed.current = null;
  };
  return (
    <TextField
      {...rest}
      value={code}
      onChange={change}
      inputMode="numeric"
      autoComplete="one-time-code"
      autoCorrect="off"
      spellCheck="false"
      autoCapitalize="off"
      className={cx('kit-one-time-code-field', className)}
    />
  );
}
