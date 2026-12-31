import { type ReactNode, type Ref } from 'react';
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
/** Answer choices as full-width rows: pressing one answers at once; then the caller locks and marks them. */
export declare function ChoiceList({ label, value, defaultValue, onChange, isDisabled, marks, rightLabel, wrongLabel, selectedLabel, emphasizeRight, children, className, ref, }: ChoiceListProps): import("react").JSX.Element;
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
/** One answer of a ChoiceList: a full-width button whose mark, when it has one, is part of its name. */
export declare function ChoiceListItem({ id, children, marker, className, ref }: ChoiceListItemProps): import("react").JSX.Element;
