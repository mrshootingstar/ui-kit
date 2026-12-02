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
