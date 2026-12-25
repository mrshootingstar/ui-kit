import type { CSSProperties, ReactNode, Ref } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { cx } from '../../internal';

/** Named by its visible content, or by `aria-label` when the content is not text. */
export type PressTargetNaming =
  | { children: ReactNode; 'aria-label'?: string }
  | { children?: ReactNode; 'aria-label': string };

export type PressTargetProps = PressTargetNaming & {
  /** Says the target stands for what is shown now, such as the tile whose item is in a preview beside it. The kit draws nothing for it. */
  'aria-current'?: boolean | 'page' | 'step' | 'location' | 'date' | 'time' | 'true' | 'false';
  isDisabled?: boolean;
  onPress?: () => void;
  onHoverChange?: (isHovering: boolean) => void;
  onFocusChange?: (isFocused: boolean) => void;
  /** Paints the content; the kit adds only the focus ring, state layer, disabled look and target floor. */
  className?: string;
  /** Places the target, such as `left` and `top` over a canvas. */
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
};

/** A pressable with no geometry of its own, for content the caller positions (canvas labels, timeline markers). */
export function PressTarget({ children, 'aria-label': ariaLabel, 'aria-current': ariaCurrent, isDisabled, onPress, onHoverChange, onFocusChange, className, style, ref }: PressTargetProps) {
  return (
    <AriaButton
      ref={ref}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      isDisabled={isDisabled}
      onPress={onPress}
      onHoverChange={onHoverChange}
      onFocusChange={onFocusChange}
      className={cx('kit-press-target', className)}
      style={style}
    >
      {children}
    </AriaButton>
  );
}
