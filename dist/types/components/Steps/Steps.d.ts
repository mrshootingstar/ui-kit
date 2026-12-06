import type { Ref } from 'react';
/** A step's state, shown by its glyph's shape and said in words: a filled tick, a thick ring or a thin ring. */
export type StepState = 'done' | 'current' | 'upcoming';
export type StepItem = {
    id: string;
    label: string;
    state: StepState;
    /** A short line after the label, such as the current step's date. */
    detail?: string;
};
/** The words read after each step's label; translate them with the rest of the UI. */
export type StepStateLabels = Record<StepState, string>;
export type StepsProps = {
    /** The list's accessible name, such as "Reminders". */
    label: string;
    items: readonly StepItem[];
    /** "done", "next" and "later" by default. */
    stateLabels?: StepStateLabels;
    className?: string;
    ref?: Ref<HTMLOListElement>;
};
/**
 * A compact, non-interactive track of checkpoints in one line that wraps: done, the current one with its
 * detail, and the ones after it. An ordered list; each state is a glyph shape and a word, never colour alone.
 */
export declare function Steps({ label, items, stateLabels, className, ref }: StepsProps): import("react").JSX.Element;
