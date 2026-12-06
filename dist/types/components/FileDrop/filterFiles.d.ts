/** Why a file was turned away: its type is not in `accept`, or it is larger than `maxSize`. */
export type FileDropRejectionReason = 'type' | 'size';
export type FileDropRejection = {
    file: File;
    reason: FileDropRejectionReason;
};
export type FileRules = {
    /** MIME types (`application/pdf`), wildcards (`image/*`) or extensions (`.pdf`); empty or absent accepts any type. */
    accept?: readonly string[];
    /** The largest accepted size in bytes; absent means no limit. */
    maxSize?: number;
};
export type FilteredFiles = {
    accepted: File[];
    rejected: FileDropRejection[];
};
/** Splits files into the ones the rules accept and the rejected ones with a reason; type is checked before size. */
export declare function filterFiles(files: readonly File[], { accept, maxSize }: FileRules): FilteredFiles;
