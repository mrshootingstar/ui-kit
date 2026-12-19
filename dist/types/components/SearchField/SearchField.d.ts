import { type ReactNode, type Ref } from 'react';
import { type SearchFieldProps as AriaSearchFieldProps } from 'react-aria-components';
export type SearchFieldProps = Omit<AriaSearchFieldProps, 'className' | 'children' | 'style'> & {
    /** The accessible name; the field shows `placeholder` instead of a visible label. */
    label: string;
    placeholder?: string;
    /** A decorative search glyph before the text. */
    icon?: ReactNode;
    /** The clear button's glyph. With it, a visible clear button shows while there is text. */
    clearIcon?: ReactNode;
    /** The clear button's name; translate it with the rest of the UI. */
    clearLabel?: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/** A search bar: one filled row with an optional search glyph and a clear button. Escape clears it. */
export declare function SearchField({ label, placeholder, icon, clearIcon, clearLabel, className, ...rest }: SearchFieldProps): import("react").JSX.Element;
