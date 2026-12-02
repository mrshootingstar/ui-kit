import { useId, type ReactNode } from 'react';

/**
 * An accessible description that is never shown: a `hidden` element inside the named element,
 * referenced by `aria-describedby` (merged after the caller's own). Hidden content is skipped when
 * the name is computed from content, so the name stays the same; `aria-describedby` is read by
 * every browser and screen reader, unlike the ARIA 1.3 `aria-description` attribute.
 */
export function useHiddenDescription(text: string | undefined, describedBy: string | undefined): { describedBy: string | undefined; node: ReactNode } {
  const id = useId();
  if (!text) return { describedBy, node: null };
  return {
    describedBy: [describedBy, id].filter(Boolean).join(' '),
    node: (
      <span id={id} hidden>
        {text}
      </span>
    ),
  };
}
