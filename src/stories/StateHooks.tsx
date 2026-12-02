import type { ReactNode } from 'react';

const defaultHooks = ['hovered', 'focus-visible', 'pressed', 'disabled', 'pending'] as const;

type Props = {
  className: string;
  variants: readonly string[];
  /** The data-* state hooks to paint; Button's full set by default. */
  hooks?: readonly string[];
  children: (state: string) => ReactNode;
};

/** Paints each variant in each state through the documented data-* hooks, without interaction. */
export function StateHooks({ className, variants, hooks = defaultHooks, children }: Props) {
  return (
    <div className="kit-showcase__matrix" aria-hidden="true">
      {variants.map((variant) => (
        <div key={variant} className="kit-showcase__row">
          <span className={className} data-variant={variant}>
            {children(variant)}
          </span>
          {hooks.map((hook) => (
            <span key={hook} className={className} data-variant={variant} {...{ [`data-${hook}`]: true }}>
              {children(hook)}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
