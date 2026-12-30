/**
 * A built-in mark that needs no icon set: a check, a dash or a down chevron drawn by CSS from
 * tokens, or the open-in-new arrow drawn from one Material Symbols path.
 */
export declare function Mark({ kind, className }: {
    kind: 'check' | 'dash' | 'chevron' | 'open-in-new';
    className?: string;
}): import("react").JSX.Element;
