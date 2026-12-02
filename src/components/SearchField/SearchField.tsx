import { useRef, type ReactNode, type Ref } from 'react';
import {
  Button,
  Input,
  SearchField as AriaSearchField,
  type SearchFieldProps as AriaSearchFieldProps,
} from 'react-aria-components';
import { cx, focusFromContainer } from '../../internal';
import { browserFocus } from '../../adapters';

export type SearchFieldProps = Omit<AriaSearchFieldProps, 'className' | 'children' | 'style'> & {
  /** The accessible name; the field shows `placeholder` instead of a visible label. */
  label: string;
  placeholder?: string;
  /** A decorative search glyph before the text. */
  icon?: ReactNode;
  /** The clear button's glyph. With it, a visible clear button shows while there is text. */
  clearIcon?: ReactNode;
  /** The clear button's name; translate it with the rest of the UI. */
  clearLabel?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/** A search bar: one filled row with an optional search glyph and a clear button. Escape clears it. */
export function SearchField({ label, placeholder, icon, clearIcon, clearLabel = 'Clear search', className, ...rest }: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <AriaSearchField {...rest} aria-label={label} className={cx('kit-search-field', className)}>
      <div className="kit-search-field__container" onMouseDown={(event) => focusFromContainer(event, inputRef.current, browserFocus)}>
        {icon && (
          <span className="kit-search-field__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <Input ref={inputRef} className="kit-search-field__input" placeholder={placeholder} />
        {clearIcon && (
          <Button className="kit-search-field__clear" aria-label={clearLabel}>
            {clearIcon}
          </Button>
        )}
      </div>
    </AriaSearchField>
  );
}
