import { Children, useId, useState, type ReactNode, type Ref } from 'react';
import { Button } from '../Button';
import { cx } from '../../internal';

export type ChipGroupProps = {
  /** The list's accessible name. */
  label: string;
  /** The chips, as kit `Chip` elements, in order. */
  children: ReactNode;
  /** The chips shown while folded; 4 by default. */
  maxVisible?: number;
  /** The fewest chips that fold; a group with fewer shows them all, so it never offers "+1 more". 6 by default. */
  foldFrom?: number;
  /** The fold button's text for the hidden count, "+N more" by default; translate it with the rest of the UI. */
  moreLabel?: (hidden: number) => string;
  /** The fold button's text while open; "Show fewer" by default. */
  lessLabel?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

const defaultMore = (hidden: number) => `+${hidden} more`;

/**
 * A wrapping row of chips that folds a long set to its first few, with a text button that shows the rest in
 * place. The chips are a list; folded chips are not rendered, so assistive technology meets only what shows.
 */
export function ChipGroup({ label, children, maxVisible = 4, foldFrom = 6, moreLabel = defaultMore, lessLabel = 'Show fewer', className, ref }: ChipGroupProps) {
  const listId = useId();
  const [isOpen, setOpen] = useState(false);
  const chips = Children.toArray(children);
  const folds = chips.length >= foldFrom && maxVisible < chips.length;
  const shown = folds && !isOpen ? chips.slice(0, Math.max(0, maxVisible)) : chips;
  return (
    <div ref={ref} className={cx('kit-chip-group', className)}>
      <ul id={listId} aria-label={label} className="kit-chip-group__list">
        {shown.map((chip, index) => (
          <li key={index} className="kit-chip-group__item">
            {chip}
          </li>
        ))}
      </ul>
      {folds && (
        <Button variant="text" className="kit-chip-group__toggle" aria-expanded={isOpen} aria-controls={listId} onPress={() => setOpen(!isOpen)}>
          {isOpen ? lessLabel : moreLabel(chips.length - shown.length)}
        </Button>
      )}
    </div>
  );
}
