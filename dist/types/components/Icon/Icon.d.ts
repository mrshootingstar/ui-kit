import type { ReactNode, Ref } from 'react';
export type IconProps = {
    /** The glyph, usually an SVG from the project's own icon set. The kit ships none. */
    glyph: ReactNode;
    /** Names the icon for assistive technology. Without it the icon is decorative and hidden. */
    label?: string;
    className?: string;
    ref?: Ref<HTMLSpanElement>;
};
/** Sizes and colours any glyph consistently; it inherits the text colour. */
export declare function Icon({ glyph, label, className, ref }: IconProps): import("react").JSX.Element;
