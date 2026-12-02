import type { ReactNode, Ref } from 'react';
import { cx } from '../../internal';

export type IconProps = {
  /** The glyph, usually an SVG from the project's own icon set. The kit ships none. */
  glyph: ReactNode;
  /** Names the icon for assistive technology. Without it the icon is decorative and hidden. */
  label?: string;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
};

/** Sizes and colours any glyph consistently; it inherits the text colour. */
export function Icon({ glyph, label, className, ref }: IconProps) {
  const naming = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return (
    <span {...naming} ref={ref} className={cx('kit-icon', className)}>
      {glyph}
    </span>
  );
}
