import { useId, type CSSProperties, type Ref } from 'react';
import { ListBox, ListBoxItem, type Selection } from 'react-aria-components';
import { cx, type FieldNaming, Mark } from '../../internal';

/** One colour on offer. `color` and `onColor` are any CSS colour, such as a custom property. */
export type Swatch = {
  id: string;
  /** The colour's name, read by screen readers and shown in a tooltip. */
  label: string;
  /** The swatch fill. */
  color: string;
  /** The check mark's colour on this fill; it needs 3:1 against `color`. */
  onColor?: string;
};

/** Name the picker with `label`, or with `aria-labelledby` or `aria-label` when its label sits elsewhere. */
export type ColorSwatchesProps = FieldNaming & {
  swatches: readonly Swatch[];
  /** The chosen swatch's `id`. */
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  isDisabled?: boolean;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const firstId = (selection: Selection) => (selection === 'all' ? undefined : [...selection].map(String)[0]);

function SwatchItem({ swatch }: { swatch: Swatch }) {
  const paint = { '--_kit-color-swatches-fill': swatch.color, '--_kit-color-swatches-on-fill': swatch.onColor } as CSSProperties;
  return (
    <ListBoxItem id={swatch.id} textValue={swatch.label} aria-label={swatch.label} className="kit-color-swatches__swatch" style={paint}>
      {({ isSelected }) => (
        <>
          {isSelected && <Mark kind="check" className="kit-color-swatches__check" />}
          <span className="kit-color-swatches__tooltip" aria-hidden="true">
            {swatch.label}
          </span>
        </>
      )}
    </ListBoxItem>
  );
}

/**
 * Pick one colour from a small fixed set of named, square swatches. Arrow keys move between
 * swatches, Space or Enter picks one; the chosen one shows a check mark and a thicker outline.
 */
export function ColorSwatches({
  label,
  swatches,
  value,
  defaultValue,
  onChange,
  isDisabled,
  className,
  ref,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: ColorSwatchesProps) {
  const labelId = useId();
  return (
    <div ref={ref} className={cx('kit-color-swatches', className)} data-disabled={isDisabled || undefined}>
      {label !== undefined && (
        <span id={labelId} className="kit-color-swatches__label">
          {label}
        </span>
      )}
      <ListBox
        layout="grid"
        selectionMode="single"
        disallowEmptySelection
        aria-label={ariaLabel}
        aria-labelledby={label !== undefined ? labelId : ariaLabelledBy}
        selectedKeys={value === undefined ? undefined : [value]}
        defaultSelectedKeys={defaultValue === undefined ? undefined : [defaultValue]}
        onSelectionChange={(selection) => {
          const id = firstId(selection);
          if (id !== undefined) onChange?.(id);
        }}
        disabledKeys={isDisabled ? swatches.map((swatch) => swatch.id) : undefined}
        className="kit-color-swatches__list"
      >
        {swatches.map((swatch) => (
          <SwatchItem key={swatch.id} swatch={swatch} />
        ))}
      </ListBox>
    </div>
  );
}
