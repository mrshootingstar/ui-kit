import { type ReactNode, type Ref } from 'react';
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
/**
 * One-tap single choice as a grid of equal-height tiles: two columns, three on wider containers.
 * Pressing a tile answers at once, like ChoiceList.
 */
declare function ChoiceTileGroupRoot({ label, value, defaultValue, onChange, isDisabled, children, className, ref }: ChoiceTileGroupProps): import("react").JSX.Element;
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
declare function Tile({ id, children, icon, isDisabled, isBusy, isExpanded, controls, className, ref }: ChoiceTileProps): import("react").JSX.Element;
export declare const ChoiceTileGroup: typeof ChoiceTileGroupRoot & {
    Tile: typeof Tile;
};
export {};
