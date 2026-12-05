import type { ReactNode, Ref } from 'react';
import { Button as AriaButton, Link as AriaLink, ToggleButton } from 'react-aria-components';
import { cx, Mark } from '../../internal';

type Shared = {
  iconStart?: ReactNode;
  iconEnd?: ReactNode;
  className?: string;
  children?: ReactNode;
  isDisabled?: boolean;
  id?: string;
};

/** A filter chip: a toggle that shows a check mark while selected. */
export type FilterChipProps = Shared & {
  kind: 'filter';
  isSelected?: boolean;
  defaultSelected?: boolean;
  onChange?: (isSelected: boolean) => void;
  ref?: Ref<HTMLButtonElement>;
};
/** An assist chip: a compact action. */
export type AssistChipProps = Shared & { kind: 'assist'; onPress?: () => void; href?: never; ref?: Ref<HTMLButtonElement> };
/** A link chip: a compact destination. */
export type LinkChipProps = Shared & {
  kind: 'link';
  href: string;
  target?: string;
  rel?: string;
  /** Called when followed; the browser still follows `href`. */
  onPress?: () => void;
  ref?: Ref<HTMLAnchorElement>;
};

/**
 * `primary` and `tertiary` are tags, not states: a current item or a feature, in a brand role's colours.
 * `projected` is something planned but not yet real, such as an upcoming date: a dashed outline, no fill.
 */
export type ChipStatus = 'neutral' | 'success' | 'warning' | 'error' | 'primary' | 'tertiary' | 'projected';

/** A status chip: not interactive; it shows a state as an icon and a word in a status role's colours. */
export type StatusChipProps = {
  kind: 'status';
  status?: ChipStatus;
  /** Decorative; the word carries the meaning, never the colour or icon alone. */
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
  ref?: Ref<HTMLSpanElement>;
};

export type ChipProps = FilterChipProps | AssistChipProps | LinkChipProps | StatusChipProps;

function Content({ iconStart, iconEnd, children, isSelected }: Shared & { isSelected?: boolean }) {
  const start = isSelected ? <Mark kind="check" /> : iconStart;
  return (
    <span className="kit-chip__container">
      {start && (
        <span className="kit-chip__icon" aria-hidden="true">
          {start}
        </span>
      )}
      <span className="kit-chip__label">{children}</span>
      {iconEnd && (
        <span className="kit-chip__icon" aria-hidden="true">
          {iconEnd}
        </span>
      )}
    </span>
  );
}

/** A compact filter, action or link, or a non-interactive status. An interactive chip sits inside a full-height target. */
export function Chip(props: ChipProps) {
  if (props.kind === 'status') {
    const { kind, status = 'neutral', icon, className, children, ...rest } = props;
    return (
      <span {...rest} className={cx('kit-chip', className)} data-kind={kind} data-status={status}>
        <Content iconStart={icon}>{children}</Content>
      </span>
    );
  }
  if (props.kind === 'filter') {
    const { kind, iconStart, iconEnd, className, children, ...rest } = props;
    return (
      <ToggleButton {...rest} className={cx('kit-chip', className)} data-kind={kind}>
        {({ isSelected }) => (
          <Content iconStart={iconStart} iconEnd={iconEnd} isSelected={isSelected}>
            {children}
          </Content>
        )}
      </ToggleButton>
    );
  }
  if (props.kind === 'link') {
    const { kind, iconStart, iconEnd, className, children, onPress, ...rest } = props;
    return (
      <AriaLink {...rest} onPress={onPress && (() => onPress())} className={cx('kit-chip', className)} data-kind={kind}>
        <Content iconStart={iconStart} iconEnd={iconEnd}>
          {children}
        </Content>
      </AriaLink>
    );
  }
  const { kind, iconStart, iconEnd, className, children, onPress, ...rest } = props;
  return (
    <AriaButton {...rest} onPress={onPress && (() => onPress())} className={cx('kit-chip', className)} data-kind={kind}>
      <Content iconStart={iconStart} iconEnd={iconEnd}>
        {children}
      </Content>
    </AriaButton>
  );
}
