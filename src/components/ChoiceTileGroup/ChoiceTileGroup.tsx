import { createContext, useContext, useState, type ReactNode, type Ref } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { cx, Mark, Spinner, useForgetAnnouncements } from '../../internal';
import { browserAnnouncements } from '../../adapters';

export type ChoiceTileGroupProps = {
  /** Names the group of tiles for assistive technology, such as the question. */
  label: string;
  /** The chosen tile's `id`, or `null` for none (controlled). */
  value?: string | null;
  /** The tile chosen at first (uncontrolled). */
  defaultValue?: string | null;
  /** Called with the pressed tile's `id`: a press answers at once, with no confirm step. */
  onChange?: (id: string) => void;
  /** Locks every tile; locked tiles stay focusable and readable. */
  isDisabled?: boolean;
  /** The choices, as `ChoiceTileGroup.Tile` elements. */
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

type Tiles = {
  value: string | null;
  choose: (id: string) => void;
  isDisabled: boolean;
};

const TilesContext = /*#__PURE__*/ createContext<Tiles | null>(null);

/**
 * One-tap single choice as a grid of equal-height tiles: two columns, three on wider containers.
 * Pressing a tile answers at once, like ChoiceList.
 */
function ChoiceTileGroupRoot({ label, value, defaultValue = null, onChange, isDisabled = false, children, className, ref }: ChoiceTileGroupProps) {
  const [own, setOwn] = useState<string | null>(defaultValue);
  const chosen = value === undefined ? own : value;
  const choose = (id: string) => {
    if (isDisabled || id === chosen) return;
    if (value === undefined) setOwn(id);
    onChange?.(id);
  };
  return (
    <TilesContext.Provider value={{ value: chosen, choose, isDisabled }}>
      <div ref={ref} className={cx('kit-choice-tile-group', className)} data-disabled={isDisabled || undefined}>
        <ul aria-label={label} className="kit-choice-tile-group__tiles">
          {children}
        </ul>
      </div>
    </TilesContext.Provider>
  );
}

export type ChoiceTileProps = {
  /** Identifies the tile for `value` and `onChange`. */
  id: string;
  /** The tile's label; it wraps on whole words and is the button's accessible name. */
  children: ReactNode;
  /** A decorative icon centred above the label. */
  icon?: ReactNode;
  /** Locks this tile; it stays focusable and readable. */
  isDisabled?: boolean;
  /** Work for this tile is under way, such as saving the answer: a spinner replaces the icon, the tile is `aria-busy`, presses are ignored, and React Aria announces the pending state to a focused tile. */
  isBusy?: boolean;
  /** This tile shows or hides more content, such as an "Other" tile that reveals a text field: `true` while it is shown. Rendered as `aria-expanded`; leave it out for a tile that reveals nothing. */
  isExpanded?: boolean;
  /** The `id` of the content this tile shows or hides, rendered as `aria-controls`. */
  controls?: string;
  className?: string;
  ref?: Ref<HTMLLIElement>;
};

/** One choice of a ChoiceTileGroup: a tile button with an icon above its label. */
function Tile({ id, children, icon, isDisabled = false, isBusy = false, isExpanded, controls, className, ref }: ChoiceTileProps) {
  const tiles = useContext(TilesContext);
  // The pending announcement names the button by reference; leaving drops it (#189).
  const buttonRef = useForgetAnnouncements<HTMLButtonElement>(browserAnnouncements);
  if (!tiles) throw new Error('ChoiceTileGroup.Tile must be inside a ChoiceTileGroup.');
  const selected = tiles.value === id;
  const locked = tiles.isDisabled || isDisabled;
  return (
    <li
      ref={ref}
      className={cx('kit-choice-tile', className)}
      data-selected={selected || undefined}
      data-disabled={locked || undefined}
      data-busy={isBusy || undefined}
      aria-busy={isBusy || undefined}
    >
      <AriaButton
        ref={buttonRef}
        className="kit-choice-tile__button"
        // A locked tile stays in the tab order (aria-disabled, not disabled), so its text can still be read.
        aria-disabled={locked || undefined}
        aria-pressed={selected}
        aria-expanded={isExpanded}
        aria-controls={controls}
        isPending={isBusy}
        onPress={() => {
          if (!locked) tiles.choose(id);
        }}
      >
        {(icon !== undefined || isBusy) && (
          <span className="kit-choice-tile__icon" aria-hidden="true">
            {isBusy ? <Spinner /> : icon}
          </span>
        )}
        <span className="kit-choice-tile__label">{children}</span>
        {selected && <Mark kind="check" className="kit-choice-tile__check" />}
      </AriaButton>
    </li>
  );
}

export const ChoiceTileGroup = /*#__PURE__*/ Object.assign(ChoiceTileGroupRoot, { Tile });
