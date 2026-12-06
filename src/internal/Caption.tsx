import type { ReactNode } from 'react';

/** A heading level for a caption that joins the page outline. */
export type HeadingLevel = 2 | 3 | 4 | 5 | 6;

/** A figure's caption, `{block}__caption`: its label (`__label`), plain or a heading of the given level, then an optional `__subtitle`. */
export function Caption({ id, label, subtitle, subtitleId, headingLevel, block }: { id: string; label: string; subtitle?: string; subtitleId: string; headingLevel?: HeadingLevel; block: string }) {
  return <CaptionWithAside id={id} label={label} subtitle={subtitle} subtitleId={subtitleId} headingLevel={headingLevel} block={block} />;
}

/** A `Caption` with `aside` at the end of its row, such as room kept for a control placed over it. */
export function CaptionWithAside({ id, label, subtitle, subtitleId, headingLevel, block, aside }: { id: string; label: string; subtitle?: string; subtitleId: string; headingLevel?: HeadingLevel; block: string; aside?: ReactNode }) {
  const Heading = headingLevel ? (`h${headingLevel}` as const) : null;
  return (
    <figcaption className={`${block}__caption`}>
      {Heading ? (
        <Heading id={id} className={`${block}__label`}>
          {label}
        </Heading>
      ) : (
        <span id={id} className={`${block}__label`}>
          {label}
        </span>
      )}
      {subtitle && (
        <span id={subtitleId} className={`${block}__subtitle`}>
          {subtitle}
        </span>
      )}
      {aside}
    </figcaption>
  );
}
