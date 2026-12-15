import type { ReactNode } from 'react';
/** A heading level for a caption that joins the page outline. */
export type HeadingLevel = 2 | 3 | 4 | 5 | 6;
/** A figure's caption, `{block}__caption`: its label (`__label`), plain or a heading of the given level, then an optional `__subtitle`. */
export declare function Caption({ id, label, subtitle, subtitleId, headingLevel, block }: {
    id: string;
    label: string;
    subtitle?: string;
    subtitleId: string;
    headingLevel?: HeadingLevel;
    block: string;
}): import("react").JSX.Element;
/** A `Caption` with `aside` at the end of its row, such as room kept for a control placed over it. */
export declare function CaptionWithAside({ id, label, subtitle, subtitleId, headingLevel, block, aside }: {
    id: string;
    label: string;
    subtitle?: string;
    subtitleId: string;
    headingLevel?: HeadingLevel;
    block: string;
    aside?: ReactNode;
}): import("react").JSX.Element;
