import type { ReactNode, Ref } from 'react';
import { type ButtonProps as AriaButtonProps } from 'react-aria-components';
type Restyled = 'className' | 'children' | 'style';
export type FabProps = Omit<AriaButtonProps, Restyled> & {
    /** The glyph before the label, such as an `Icon`. It is decorative; the label names the button. */
    icon: ReactNode;
    /** The visible label, which names the button. */
    children: ReactNode;
    className?: string;
    ref?: Ref<HTMLButtonElement>;
};
/**
 * An extended floating action button: the screen's one primary action, an icon and a label on a
 * raised container with the house corner. Placing it (such as fixed at the bottom end) is the layout's job.
 */
export declare function Fab({ icon, children, className, ...rest }: FabProps): import("react").JSX.Element;
export {};
