import { Children, useCallback, useId, useLayoutEffect, useState, type CSSProperties, type ReactNode, type Ref } from 'react';
import { ToggleButton, ToggleButtonGroup, type Key } from 'react-aria-components';
import { assignRef, cx, Mark } from '../../internal';

/**
 * `content`: each segment as wide as its label, sharing out the spare room. `equal`: equal columns of at
 * least the target size, for short labels such as weekday initials; a row too narrow for all of them wraps
 * into equal columns, and choosing a segment never changes its width. `hug`: each segment as wide as its
 * label, the spare room left empty at the row's end; a narrower row wraps whole segments.
 */
export type ConnectedButtonGroupSegmentWidth = 'content' | 'equal' | 'hug';

export type ConnectedButtonGroupProps = {
  /** Names the group for assistive technology. */
  label: string;
  /** Draws `label` above the group and names the group by it (`aria-labelledby`) instead of `aria-label`. */
  showLabel?: boolean;
  /** A hint drawn under the group and tied to it by `aria-describedby`. */
  description?: ReactNode;
  /** Marks the choice as required: an asterisk after the drawn label, and `aria-required` on a single-choice group. */
  isRequired?: boolean;
  /** Text alternative for the required asterisk; translate it with the rest of the UI. */
  requiredLabel?: string;
  /** Draws the group in its error state; implied by `error`. */
  isInvalid?: boolean;
  /** An error line drawn under the group in place of the description and tied to it by `aria-describedby`. */
  error?: ReactNode;
  /** `single` (the default) or `multiple`. */
  selectionMode?: 'single' | 'multiple';
  /** The chosen items' `id`s. */
  selectedKeys?: Iterable<string>;
  defaultSelectedKeys?: Iterable<string>;
  onSelectionChange?: (ids: Set<string>) => void;
  /** In single mode, whether the last choice can be cleared. */
  disallowEmptySelection?: boolean;
  orientation?: 'horizontal' | 'vertical';
  /** `equal` lays short segments out in equal columns, such as seven weekday initials in one phone row; `hug` keeps each as wide as its label and leaves the spare room at the row's end; `content` by default. Horizontal only. */
  segmentWidth?: ConnectedButtonGroupSegmentWidth;
  isDisabled?: boolean;
  id?: string;
  /** The choices, as `ConnectedButtonGroup.Item` elements. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * Segmented choices: one (`selectionMode="single"`, the default) or several. Arrow keys move between them.
 * With `showLabel` or `description`, a column holds the label above the group and the hint under it;
 * `className` and `ref` stay on the group.
 */
function ConnectedButtonGroupRoot({
  label,
  showLabel,
  description,
  isRequired,
  requiredLabel = 'required',
  isInvalid,
  error,
  children,
  className,
  selectionMode = 'single',
  segmentWidth = 'content',
  onSelectionChange,
  ref,
  ...rest
}: ConnectedButtonGroupProps) {
  const labelId = useId();
  const descriptionId = useId();
  const invalid = Boolean(isInvalid || error);
  const support = invalid && error ? error : description;
  const hasDescription = Boolean(support);
  const single = selectionMode === 'single';
  const equal = segmentWidth === 'equal' && rest.orientation !== 'vertical';
  const columns = equal ? ({ '--_kit-connected-button-group-columns': Children.toArray(children).length } as CSSProperties) : undefined;
  // React Aria's group drops aria-required and aria-invalid, which a radiogroup supports and a toolbar does not.
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const setRef = useCallback(
    (element: HTMLDivElement | null) => {
      setNode(element);
      assignRef(ref, element);
    },
    [ref],
  );
  useLayoutEffect(() => {
    if (!node) return;
    for (const [name, on] of [['aria-required', single && Boolean(isRequired)], ['aria-invalid', single && invalid]] as const) {
      if (on) node.setAttribute(name, 'true');
      else node.removeAttribute(name);
    }
  }, [node, single, isRequired, invalid]);
  const group = (
    <ToggleButtonGroup
      {...rest}
      selectionMode={selectionMode}
      onSelectionChange={onSelectionChange && ((keys: Set<Key>) => onSelectionChange(new Set([...keys].map(String))))}
      aria-label={showLabel ? undefined : label}
      aria-labelledby={showLabel ? labelId : undefined}
      aria-describedby={hasDescription ? descriptionId : undefined}
      ref={setRef}
      className={cx('kit-connected-button-group', className)}
      data-segment-width={segmentWidth === 'content' ? undefined : segmentWidth}
      style={columns}
    >
      {children}
    </ToggleButtonGroup>
  );
  if (!showLabel && !hasDescription && !invalid) return group;
  return (
    <div className="kit-connected-button-group-field" style={columns} data-disabled={rest.isDisabled || undefined} data-invalid={invalid || undefined}>
      {showLabel && (
        <span id={labelId} className="kit-connected-button-group-field__label">
          {label}
          {isRequired && ' '}
          {isRequired && (
            <span className="kit-field__required kit-connected-button-group-field__required" role="img" aria-label={requiredLabel}>
              *
            </span>
          )}
        </span>
      )}
      {group}
      {hasDescription && (
        <span id={descriptionId} className={invalid && error ? 'kit-connected-button-group-field__error' : 'kit-connected-button-group-field__description'}>
          {support}
        </span>
      )}
    </div>
  );
}

export type ConnectedButtonGroupItemProps = {
  /** The item's key in the group's `selectedKeys`. */
  id: string;
  children: ReactNode;
  /** The full name when the visible label is short, such as "Monday" for "M"; it should start with the visible label. */
  'aria-label'?: string;
  isDisabled?: boolean;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
};

/** One choice; a chosen one shows a check mark as well as its fill. */
function ConnectedButtonGroupItem({ children, className, ...rest }: ConnectedButtonGroupItemProps) {
  return (
    <ToggleButton {...rest} className={cx('kit-connected-button', className)}>
      {({ isSelected }) => (
        <>
          {isSelected && <Mark kind="check" className="kit-connected-button__check" />}
          <span className="kit-connected-button__label">{children}</span>
        </>
      )}
    </ToggleButton>
  );
}

export const ConnectedButtonGroup = /*#__PURE__*/ Object.assign(ConnectedButtonGroupRoot, { Item: ConnectedButtonGroupItem });
