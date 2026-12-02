import { cx } from './cx';

/** Material Symbols `open_in_new` (Outlined, weight 400), unmodified; see LICENSES.md and NOTICE. */
const openInNewPath =
  'M180-120q-24 0-42-18t-18-42v-600q0-24 18-42t42-18h279v60H180v600h600v-279h60v279q0 24-18 42t-42 18H180Zm202-219-42-43 398-398H519v-60h321v321h-60v-218L382-339Z';

/**
 * A built-in mark that needs no icon set: a check, a dash or a down chevron drawn by CSS from
 * tokens, or the open-in-new arrow drawn from one Material Symbols path.
 */
export function Mark({ kind, className }: { kind: 'check' | 'dash' | 'chevron' | 'open-in-new'; className?: string }) {
  return (
    <span className={cx('kit-mark', className)} data-mark={kind} aria-hidden="true">
      {kind === 'open-in-new' && (
        <svg className="kit-mark__glyph" viewBox="0 -960 960 960" fill="currentColor" focusable="false">
          <path d={openInNewPath} />
        </svg>
      )}
    </span>
  );
}
