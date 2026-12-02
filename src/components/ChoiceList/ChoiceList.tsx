import { createContext, isValidElement, useContext, useState, type ReactNode, type Ref } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { cx } from '../../internal';

export type ChoiceMark = 'right' | 'wrong' | 'selected';

export type ChoiceListProps = {
  /** Names the group of choices for assistive technology, such as the question. */
  label: string;
  /** The chosen item's `id`, or `null` for none (controlled). */
  value?: string | null;
  /** The item chosen at first (uncontrolled). */
  defaultValue?: string | null;
  /** Called with the pressed item's `id`: a press answers at once, with no confirm step. */
  onChange?: (id: string) => void;
  /** Locks every choice; locked choices stay focusable and readable so their marks can be reviewed. */
  isDisabled?: boolean;
  /** Marks by item `id`. Without one, the chosen item is marked `selected`. */
  marks?: Record<string, ChoiceMark>;
  /** Added to a right choice's accessible name. */
  rightLabel?: string;
  /** Added to a wrong choice's accessible name. */
  wrongLabel?: string;
  /** Added to a selected choice's accessible name. */
  selectedLabel?: string;
  /** Plays a short scale and fade-in on a mark that turns `right` after the list mounts; off under reduced motion. */
  emphasizeRight?: boolean;
  /** The choices, as `ChoiceListItem` elements. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLUListElement>;
};

type Choices = {
  value: string | null;
  choose: (id: string) => void;
  isDisabled: boolean;
  marks: Record<string, ChoiceMark>;
  markLabels: Record<ChoiceMark, string>;
  emphasizeRight: boolean;
};

const ChoicesContext = /*#__PURE__*/ createContext<Choices | null>(null);

/** Answer choices as full-width rows: pressing one answers at once; then the caller locks and marks them. */
export function ChoiceList({
  label,
  value,
  defaultValue = null,
  onChange,
  isDisabled = false,
  marks = {},
  rightLabel = 'Right answer',
  wrongLabel = 'Wrong answer',
  selectedLabel = 'Your answer',
  emphasizeRight = true,
  children,
  className,
  ref,
}: ChoiceListProps) {
  const [own, setOwn] = useState<string | null>(defaultValue);
  const chosen = value === undefined ? own : value;
  const choose = (id: string) => {
    if (isDisabled || id === chosen) return;
    if (value === undefined) setOwn(id);
    onChange?.(id);
  };
  const markLabels = { right: rightLabel, wrong: wrongLabel, selected: selectedLabel };
  return (
    <ChoicesContext.Provider value={{ value: chosen, choose, isDisabled, marks, markLabels, emphasizeRight }}>
      <ul ref={ref} aria-label={label} className={cx('kit-choice-list', className)} data-disabled={isDisabled || undefined}>
        {children}
      </ul>
    </ChoicesContext.Provider>
  );
}

export type ChoiceListItemProps = {
  /** Identifies the choice for `value`, `onChange` and `marks`. */
  id: string;
  /** The choice's text; it wraps, and it is the button's accessible name. */
  children: ReactNode;
  /** A short key, such as a letter, in a fixed-width leading slot; it starts the accessible name ("A, Stop at the line"). Pass `<span aria-hidden>` to keep it silent. */
  marker?: ReactNode;
  className?: string;
  ref?: Ref<HTMLLIElement>;
};

/** A marker passed as `<span aria-hidden>` is silent, so it needs no separator in the name either. */
function isSilent(marker: ReactNode) {
  if (!isValidElement<{ 'aria-hidden'?: unknown }>(marker)) return false;
  const hidden = marker.props['aria-hidden'];
  return hidden === true || hidden === 'true';
}

/** One answer of a ChoiceList: a full-width button whose mark, when it has one, is part of its name. */
export function ChoiceListItem({ id, children, marker, className, ref }: ChoiceListItemProps) {
  const choices = useContext(ChoicesContext);
  if (!choices) throw new Error('ChoiceListItem must be inside a ChoiceList.');
  const selected = choices.value === id;
  const mark = choices.marks[id] ?? (selected ? 'selected' : undefined);
  // A row that is already right when it mounts (a restored page) shows its mark without the emphasis.
  const [mountedRight] = useState(mark === 'right');
  const emphasized = choices.emphasizeRight && mark === 'right' && !mountedRight;
  const label = (
    <span className="kit-choice-list-item__label">
      {children}
      {mark && <span className="kit-choice-list-item__mark-label">{`, ${choices.markLabels[mark]}`}</span>}
    </span>
  );
  return (
    <li
      ref={ref}
      className={cx('kit-choice-list-item', className)}
      data-mark={mark}
      data-selected={selected || undefined}
      data-disabled={choices.isDisabled || undefined}
      data-emphasized={emphasized || undefined}
    >
      <AriaButton
        className="kit-choice-list-item__button"
        // A locked choice stays in the tab order (aria-disabled, not disabled), so a screen-reader user can review the marks.
        aria-disabled={choices.isDisabled || undefined}
        aria-pressed={selected}
        onPress={() => choices.choose(id)}
      >
        {/* The mark's text sits in the label, not in aria-label, so the name starts with the visible text (WCAG 2.5.3). */}
        {marker === undefined ? (
          label
        ) : (
          <span className="kit-choice-list-item__content">
            <span className="kit-choice-list-item__marker">
              {marker}
              {!isSilent(marker) && <span className="kit-choice-list-item__marker-separator">,</span>}
            </span>
            {/* Not drawn between flex items; it spaces the name where no layout does (jsdom). */}
            {' '}
            {label}
          </span>
        )}
        <span className="kit-choice-list-item__mark" aria-hidden="true" />
      </AriaButton>
    </li>
  );
}
