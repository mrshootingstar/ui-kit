import type { Ref } from 'react';
import { cx } from '../../internal';

export type AvatarProps = {
  /** One or two letters shown when there is no picture. */
  initials?: string;
  /** A picture of the person or thing; it fills the round container. */
  src?: string;
  /** Names the avatar for assistive technology. Without it the avatar is decorative and hidden. */
  label?: string;
  className?: string;
  ref?: Ref<HTMLSpanElement>;
};

/** A round picture or initials that stands for a person or an item. */
export function Avatar({ initials, src, label, className, ref }: AvatarProps) {
  const naming = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return (
    <span {...naming} ref={ref} className={cx('kit-avatar', className)}>
      {src ? <img className="kit-avatar__image" src={src} alt="" /> : <span className="kit-avatar__initials">{initials}</span>}
    </span>
  );
}
