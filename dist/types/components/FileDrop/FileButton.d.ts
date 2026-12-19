import type { ReactNode } from 'react';
import { type ButtonVariant } from '../Button';
import { type FileDropRejection } from './filterFiles';
export type FileButtonProps = {
    /** MIME types (`application/pdf`), wildcards (`image/*`) or extensions (`.pdf`). Leave it out to accept any type. */
    accept?: string[];
    /** Takes several files at once; otherwise only the first pick counts. */
    multiple?: boolean;
    /** The largest accepted file size in bytes. */
    maxSize?: number;
    /** Called with the accepted files of a pick; never with an empty list. */
    onFiles: (files: File[]) => void;
    /** Called with each turned-away file and why (`type` or `size`); never with an empty list. */
    onReject?: (rejections: FileDropRejection[]) => void;
    /** `tonal` by default. */
    variant?: ButtonVariant;
    isDisabled?: boolean;
    /** The button's visible text, such as "Upload". Translate it. */
    children: ReactNode;
    className?: string;
};
/** A button that opens the file picker and sorts the picks by the same type and size rules as `FileDrop`, with no drop region. */
export declare function FileButton({ accept, multiple, maxSize, onFiles, onReject, variant, isDisabled, children, className }: FileButtonProps): import("react").JSX.Element;
