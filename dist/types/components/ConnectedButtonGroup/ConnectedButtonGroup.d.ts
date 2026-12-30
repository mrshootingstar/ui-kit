import { type ReactNode, type Ref } from 'react';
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
declare function ConnectedButtonGroupRoot({ label, showLabel, description, isRequired, requiredLabel, isInvalid, error, children, className, selectionMode, segmentWidth, onSelectionChange, ref, ...rest }: ConnectedButtonGroupProps): import("react").JSX.Element;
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
declare function ConnectedButtonGroupItem({ children, className, ...rest }: ConnectedButtonGroupItemProps): import("react").JSX.Element;
export declare const ConnectedButtonGroup: typeof ConnectedButtonGroupRoot & {
    Item: typeof ConnectedButtonGroupItem;
};
export {};
