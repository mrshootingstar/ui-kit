import { type Ref } from 'react';
import type { ClipboardPort, Scheduler } from '../../../ports';
/** How long the copy button shows its copied label, in milliseconds. */
export declare const copiedDuration = 2000;
/** The code's lines for display: split on line breaks, without the one empty line a final break would add. */
export declare const codeLines: (code: string) => string[];
export type CodeBlockViewProps = {
    code: string;
    label: string;
    language?: string;
    wrap: boolean;
    highlightLines?: readonly number[];
    copyLabel: string;
    copiedLabel: string;
    className?: string;
    ref?: Ref<HTMLDivElement>;
    clipboard: ClipboardPort;
    scheduler: Scheduler;
};
/** The code block with its platform ports injected. The public `CodeBlock` passes the browser ones. */
export declare function CodeBlockView({ code, label, language, wrap, highlightLines, copyLabel, copiedLabel, className, ref, clipboard, scheduler }: CodeBlockViewProps): import("react").JSX.Element;
