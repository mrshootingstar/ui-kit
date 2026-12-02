import { useRef, type ReactNode, type Ref } from 'react';
import {
  Button as AriaButton,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
  type Key,
} from 'react-aria-components';
import { cx, FieldLabel, FieldSupport, focusFromContainer, Mark, useThemeBoundary } from '../../internal';
import { browserFocus, browserThemeContainer } from '../../adapters';
import { fieldClasses } from './fieldClasses';
import { NativeSelectField, SelectOption, type NativeSelectProps } from './NativeSelect';

/** The listbox form: a popover list of `Select.Item`s, styled by the kit. */
export type SelectListProps = {
  native?: false;
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  /** The options, as `Select.Item` elements. */
  children: ReactNode;
  /** Shown while nothing is chosen. */
  placeholder?: string;
  /** The chosen item's `id`; `null` when none is chosen. */
  selectedKey?: string | null;
  defaultSelectedKey?: string;
  onSelectionChange?: (id: string | null) => void;
  disabledKeys?: Iterable<string>;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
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

/** The native form of Select: NativeSelect's props with `native: true`. */
export type SelectNativeProps = NativeSelectProps & { native: true };

export type SelectProps = SelectListProps | SelectNativeProps;

function SelectRoot({ requiredLabel = 'required', ...props }: SelectProps) {
  return props.native ? <NativeSelectField {...props} requiredLabel={requiredLabel} /> : <ListSelect {...props} requiredLabel={requiredLabel} />;
}

function ListSelect({
  label,
  description,
  error,
  children,
  onSelectionChange,
  requiredLabel,
  className,
  isInvalid,
  ref,
  ...rest
}: SelectListProps & { requiredLabel: string }) {
  const [rootRef, boundary] = useThemeBoundary(browserThemeContainer, ref);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <AriaSelect
      {...rest}
      onSelectionChange={onSelectionChange && ((key: Key | null) => onSelectionChange(key === null ? null : String(key)))}
      ref={rootRef}
      isInvalid={isInvalid || Boolean(error) || undefined}
      className={cx('kit-select', 'kit-field', className)}
    >
      <div className={cx('kit-select__container', 'kit-field__container')} onMouseDown={(event) => focusFromContainer(event, triggerRef.current, browserFocus)}>
        <FieldLabel classes={fieldClasses} isRequired={rest.isRequired} requiredLabel={requiredLabel}>
          {label}
        </FieldLabel>
        <AriaButton ref={triggerRef} className="kit-select__trigger">
          <SelectValue className="kit-select__value" />
          <Mark kind="chevron" className="kit-select__chevron" />
        </AriaButton>
      </div>
      <FieldSupport classes={fieldClasses} description={description} error={error} />
      <Popover className="kit-select__popover" offset={0} UNSTABLE_portalContainer={boundary}>
        <ListBox className="kit-select__list">
          {children}
        </ListBox>
      </Popover>
    </AriaSelect>
  );
}

export type SelectItemProps = {
  /** The option's id, reported by the select's `onSelectionChange`. */
  id: string;
  children: ReactNode;
  /** The text for typeahead and the closed field when `children` is not plain text. */
  textValue?: string;
  isDisabled?: boolean;
  className?: string;
};

/** One option of a Select. Its text is its accessible name and its typeahead value. */
function SelectItem({ children, className, textValue, ...rest }: SelectItemProps) {
  return (
    <ListBoxItem
      {...rest}
      textValue={textValue ?? (typeof children === 'string' ? children : undefined)}
      className={cx('kit-select__item', className)}
    >
      {({ isSelected }) => (
        <>
          <span className="kit-select__item-label">{children}</span>
          {isSelected && <Mark kind="check" className="kit-select__check" />}
        </>
      )}
    </ListBoxItem>
  );
}

/**
 * A filled field that opens a list of options; `native` puts a real `<select>` inside for the platform's own picker.
 * `Select` carries both forms; use `NativeSelect` when only the native one is needed, so the listbox and popover stay out of the bundle.
 */
export const Select = /*#__PURE__*/ Object.assign(SelectRoot, { Item: SelectItem, Option: SelectOption });
