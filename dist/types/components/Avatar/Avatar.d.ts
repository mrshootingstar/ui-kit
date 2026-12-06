import type { Ref } from 'react';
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
export declare function Avatar({ initials, src, label, className, ref }: AvatarProps): import("react").JSX.Element;
