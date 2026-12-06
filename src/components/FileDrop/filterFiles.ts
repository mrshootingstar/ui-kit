/** Why a file was turned away: its type is not in `accept`, or it is larger than `maxSize`. */
export type FileDropRejectionReason = 'type' | 'size';

export type FileDropRejection = { file: File; reason: FileDropRejectionReason };

export type FileRules = {
  /** MIME types (`application/pdf`), wildcards (`image/*`) or extensions (`.pdf`); empty or absent accepts any type. */
  accept?: readonly string[];
  /** The largest accepted size in bytes; absent means no limit. */
  maxSize?: number;
};

export type FilteredFiles = { accepted: File[]; rejected: FileDropRejection[] };

function matchesType(file: File, pattern: string): boolean {
  const rule = pattern.trim().toLowerCase();
  if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
  const type = file.type.toLowerCase();
  if (rule === '*/*' || rule === '*') return true;
  if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
  return type === rule;
}

/** Splits files into the ones the rules accept and the rejected ones with a reason; type is checked before size. */
export function filterFiles(files: readonly File[], { accept, maxSize }: FileRules): FilteredFiles {
  const result: FilteredFiles = { accepted: [], rejected: [] };
  for (const file of files) {
    if (accept && accept.length > 0 && !accept.some((pattern) => matchesType(file, pattern))) result.rejected.push({ file, reason: 'type' });
    else if (maxSize !== undefined && file.size > maxSize) result.rejected.push({ file, reason: 'size' });
    else result.accepted.push(file);
  }
  return result;
}

/** Applies the rules to a pick or drop (only the first file unless `multiple`) and reports each side; neither callback gets an empty list. */
export function sortFiles(
  files: readonly File[],
  { multiple, onFiles, onReject, ...rules }: FileRules & { multiple: boolean; onFiles: (files: File[]) => void; onReject?: (rejections: FileDropRejection[]) => void },
) {
  const { accepted, rejected } = filterFiles(multiple ? files : files.slice(0, 1), rules);
  if (accepted.length > 0) onFiles(accepted);
  if (rejected.length > 0) onReject?.(rejected);
}
