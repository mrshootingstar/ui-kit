import { useContext, useRef, type ReactNode, type Ref } from 'react';
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  ComboBoxStateContext,
  Group,
  Header,
  Input,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Popover,
  type Key,
} from 'react-aria-components';
import {
  cx,
  FieldLabel,
  FieldSupport,
  type FieldClasses,
  type FieldNaming,
  focusFromContainer,
  Mark,
  Spinner,
  type TextInputHints,
  useMeasuredThemeBoundary,
} from '../../internal';
import { browserFocus, browserThemeContainer } from '../../adapters';

const fieldClasses: FieldClasses = {
  label: 'kit-combo-box__label',
  required: 'kit-combo-box__required',
  description: 'kit-combo-box__description',
  error: 'kit-combo-box__error',
};

const showEverything = () => true;

/**
 * Always mounted, so screen readers announce loading and no-results as they change; empty otherwise.
 * `data-live-announcer` is React Aria's marker that keeps it readable while the open list hides the rest.
 * It is set only while the list is open: React Aria never hides a marked element, so a modal opened over
 * a form holding a closed field could not hide the form as a whole.
 */
function Status({ isLoading, loadingText, emptyText }: { isLoading?: boolean; loadingText: ReactNode; emptyText: ReactNode }) {
  const state = useContext(ComboBoxStateContext);
  const isOpen = Boolean(state?.isOpen);
  const isEmpty = isOpen && state?.collection.size === 0;
  return (
    <span role="status" className="kit-combo-box__status" data-live-announcer={isOpen ? 'true' : undefined}>
      {isLoading ? loadingText : isEmpty ? emptyText : null}
    </span>
  );
}

/**
 * Name the field with `label`, or with `aria-labelledby` or `aria-label` when its label sits outside
 * the field.
 */
export type ComboBoxProps = FieldNaming &
  TextInputHints & {
    /** The options, as `ComboBox.Item` and `ComboBox.Section` elements. */
    children: ReactNode;
    description?: ReactNode;
    /** Replaces the description while the field is invalid. */
    error?: ReactNode;
    placeholder?: string;
    /** The typed text. */
    inputValue?: string;
    defaultInputValue?: string;
    onInputChange?: (value: string) => void;
    /** The chosen item's `id`; `null` when none is chosen. */
    selectedKey?: string | null;
    defaultSelectedKey?: string;
    onSelectionChange?: (id: string | null) => void;
    /** Keeps typed text that matches no item when the field loses focus, instead of restoring the chosen item's text. */
    allowsCustomValue?: boolean;
    /**
     * `contains` (the default) shows the items whose text contains the typed text. `none` shows every
     * item as given, for results the caller filters itself, such as a remote search.
     */
    filter?: 'contains' | 'none';
    /**
     * What opens the list besides the button and ArrowDown: `input` (React Aria's default) when the
     * person types, `focus` as soon as the field gets focus, such as for a short list of saved entries,
     * and `manual` only through the button or the keyboard.
     */
    menuTrigger?: 'input' | 'focus' | 'manual';
    /** Results are on their way: a spinner shows in the field and, with no items yet, `loadingText` in the list. */
    isLoading?: boolean;
    /** Shown in the open list while loading with no items yet; translate it with the rest of the UI. */
    loadingText?: ReactNode;
    /** Shown in the open list when no item matches; translate it with the rest of the UI. */
    emptyText?: ReactNode;
    disabledKeys?: Iterable<string>;
    isDisabled?: boolean;
    isReadOnly?: boolean;
    isRequired?: boolean;
    isInvalid?: boolean;
    /** Form field name; the chosen id is submitted, or the typed text with `allowsCustomValue`. */
    name?: string;
    id?: string;
    autoFocus?: boolean;
    /** Text alternative for the required asterisk; translate it with the rest of the UI. */
    requiredLabel?: string;
    /** Names the button that opens the list; translate it with the rest of the UI. */
    openLabel?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
  };

/**
 * A filled text field with a list of suggestions. Typing filters the list, arrow keys move through it,
 * Enter picks and Escape closes. The list portals into the nearest theme boundary.
 */
function ComboBoxRoot({
  label,
  children,
  description,
  error,
  placeholder,
  onSelectionChange,
  filter = 'contains',
  isLoading,
  loadingText = 'Loading…',
  emptyText = 'No results',
  isInvalid,
  requiredLabel = 'required',
  openLabel = 'Show suggestions',
  autoCapitalize,
  autoCorrect,
  spellCheck,
  className,
  ...rest
}: ComboBoxProps) {
  const [anchorRef, boundary, isMeasured] = useMeasuredThemeBoundary<HTMLSpanElement>(browserThemeContainer);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <AriaComboBox
      {...rest}
      onSelectionChange={onSelectionChange && ((key: Key | null) => onSelectionChange(key === null ? null : String(key)))}
      defaultFilter={filter === 'none' ? showEverything : undefined}
      allowsEmptyCollection
      isInvalid={isInvalid || Boolean(error) || undefined}
      className={cx('kit-combo-box', 'kit-field', className)}
      data-loading={isLoading || undefined}
    >
      <span ref={anchorRef} className="kit-combo-box__anchor" hidden />
      <Group role="presentation" className="kit-combo-box__frame">
        <div
          className={cx('kit-combo-box__container', 'kit-field__container')}
          onMouseDown={(event) => focusFromContainer(event, inputRef.current, browserFocus)}
        >
          {label !== undefined && (
            <FieldLabel classes={fieldClasses} isRequired={rest.isRequired} requiredLabel={requiredLabel}>
              {label}
            </FieldLabel>
          )}
          <div className="kit-combo-box__row">
            <Input
              ref={inputRef}
              className="kit-combo-box__input"
              placeholder={placeholder}
              autoCapitalize={autoCapitalize}
              autoCorrect={autoCorrect}
              spellCheck={spellCheck}
            />
            {isLoading && <Spinner />}
          </div>
        </div>
        <AriaButton className="kit-combo-box__trigger" aria-label={openLabel}>
          <Mark kind="chevron" className="kit-combo-box__chevron" />
        </AriaButton>
      </Group>
      <FieldSupport classes={fieldClasses} description={description} error={error} />
      <Status isLoading={isLoading} loadingText={loadingText} emptyText={emptyText} />
      {isMeasured && (
        <Popover className="kit-combo-box__popover" offset={0} UNSTABLE_portalContainer={boundary}>
          <ListBox
            className="kit-combo-box__list"
            renderEmptyState={() => <div className="kit-combo-box__empty">{isLoading ? loadingText : emptyText}</div>}
          >
            {children}
          </ListBox>
        </Popover>
      )}
    </AriaComboBox>
  );
}

export type ComboBoxItemProps = {
  /** The item's id, reported by the field's `onSelectionChange`. */
  id: string;
  children: ReactNode;
  /** The text for filtering and for the field once chosen, when `children` is not plain text. */
  textValue?: string;
  isDisabled?: boolean;
  className?: string;
};

/** One suggestion. Its children may be rich content; give it `textValue` then. */
function Item({ children, className, textValue, ...rest }: ComboBoxItemProps) {
  return (
    <ListBoxItem
      {...rest}
      textValue={textValue ?? (typeof children === 'string' ? children : undefined)}
      className={cx('kit-combo-box__item', className)}
    >
      {({ isSelected }) => (
        <>
          <span className="kit-combo-box__item-label">{children}</span>
          {isSelected && <Mark kind="check" className="kit-combo-box__check" />}
        </>
      )}
    </ListBoxItem>
  );
}

export type ComboBoxSectionProps = {
  id?: string;
  /** A header row that also names the group, such as where its results come from. */
  title?: ReactNode;
  /** Names the group when it has no `title`. */
  'aria-label'?: string;
  /** The section's `ComboBox.Item` elements. */
  children: ReactNode;
  className?: string;
};

/** A group of suggestions, set apart from the next group by a divider. */
function Section({ title, children, className, ...rest }: ComboBoxSectionProps) {
  return (
    <ListBoxSection {...rest} className={cx('kit-combo-box__section', className)}>
      {title !== undefined && <Header className="kit-combo-box__header">{title}</Header>}
      {children}
    </ListBoxSection>
  );
}

export const ComboBox = /*#__PURE__*/ Object.assign(ComboBoxRoot, { Item, Section });
