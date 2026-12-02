import { useId, type ReactNode, type Ref } from 'react';
import { ToggleButton, ToggleButtonGroup, type Key } from 'react-aria-components';
import { cx, Mark } from '../../internal';

export type ConnectedButtonGroupProps = {
  /** Names the group for assistive technology. */
  label: string;
  /** Draws `label` above the group and names the group by it (`aria-labelledby`) instead of `aria-label`. */
  showLabel?: boolean;
  /** A hint drawn under the group and tied to it by `aria-describedby`. */
  description?: ReactNode;
  /** `single` (the default) or `multiple`. */
  selectionMode?: 'single' | 'multiple';
  /** The chosen items' `id`s. */
  selectedKeys?: Iterable<string>;
  defaultSelectedKeys?: Iterable<string>;
  onSelectionChange?: (ids: Set<string>) => void;
  /** In single mode, whether the last choice can be cleared. */
  disallowEmptySelection?: boolean;
  orientation?: 'horizontal' | 'vertical';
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
  children,
  className,
  selectionMode = 'single',
  onSelectionChange,
  ...rest
}: ConnectedButtonGroupProps) {
  const labelId = useId();
  const descriptionId = useId();
  const hasDescription = Boolean(description);
  const group = (
    <ToggleButtonGroup
      {...rest}
      selectionMode={selectionMode}
      onSelectionChange={onSelectionChange && ((keys: Set<Key>) => onSelectionChange(new Set([...keys].map(String))))}
      aria-label={showLabel ? undefined : label}
      aria-labelledby={showLabel ? labelId : undefined}
      aria-describedby={hasDescription ? descriptionId : undefined}
      className={cx('kit-connected-button-group', className)}
    >
      {children}
    </ToggleButtonGroup>
  );
  if (!showLabel && !hasDescription) return group;
  return (
    <div className="kit-connected-button-group-field" data-disabled={rest.isDisabled || undefined}>
      {showLabel && (
        <span id={labelId} className="kit-connected-button-group-field__label">
          {label}
        </span>
      )}
      {group}
      {hasDescription && (
        <span id={descriptionId} className="kit-connected-button-group-field__description">
          {description}
        </span>
      )}
    </div>
  );
}

export type ConnectedButtonGroupItemProps = {
  /** The item's key in the group's `selectedKeys`. */
  id: string;
  children: ReactNode;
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
