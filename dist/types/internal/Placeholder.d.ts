import type { CSSProperties } from 'react';
/** A block that holds a component's place while its data loads; hidden from assistive technology. */
export declare function Placeholder({ className, style }: {
    className?: string;
    style?: CSSProperties;
}): import("react").JSX.Element;
/** The loading words, announced as a status and otherwise hidden. */
export declare function LoadingStatus({ words }: {
    words: string;
}): import("react").JSX.Element;
