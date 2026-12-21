import type { ReactNode, Ref } from 'react';
import { DropZone, FileTrigger, isFileDropItem, type DropItem } from 'react-aria-components';
import { cx } from '../../internal';
import { Button } from '../Button';
import { sortFiles, type FileDropRejection } from './filterFiles';

/** Where the file picker button sits: before the wrapped content (`start`), after it (`end`), or nowhere (`none`: the page places a `FileButton` itself). */
export type FileDropActionPlacement = 'start' | 'end' | 'none';
/** `stack` puts the button and the content one above the other; `inline` puts them on one line, wrapping when it runs out of room. */
export type FileDropLayout = 'stack' | 'inline';
/** The file picker button's look: `tonal` (default), or `filled` where a tonal button would not stand out, such as on a tinted band. */
export type FileDropButtonVariant = 'tonal' | 'filled';

export type FileDropProps = {
  /** MIME types (`application/pdf`), wildcards (`image/*`) or extensions (`.pdf`). Leave it out to accept any type. */
  accept?: string[];
  /** Takes several files at once; otherwise only the first file of a drop or pick counts. */
  multiple?: boolean;
  /** The largest accepted file size in bytes. */
  maxSize?: number;
  /** Called with the accepted files of a drop, paste or pick; never with an empty list. */
  onFiles: (files: File[]) => void;
  /** Called with each turned-away file and why (`type` or `size`); never with an empty list. */
  onReject?: (rejections: FileDropRejection[]) => void;
  /** Names the drop target for assistive technology, such as "Upload files". Translate it. */
  label: string;
  /** The visible text of the button that opens the file picker, such as "Choose files"; unused with `actionPlacement="none"`. Translate it. */
  buttonLabel: string;
  /** The text shown over the region while files are dragged over it; defaults to `label`. Translate it. */
  dropLabel?: string;
  /** The page content the drop target wraps. */
  children?: ReactNode;
  /**
   * `start` (the default) puts the button before `children`, `end` after them, in reading and focus order. `none`
   * renders no button: place a `FileButton` inside `children` yourself, given the same `accept`, `multiple`,
   * `maxSize`, `onFiles` and `onReject`, so picked files follow the same rules as dropped ones.
   */
  actionPlacement?: FileDropActionPlacement;
  /** `inline` sets the button and the content on one line, such as a compact upload row; `stack` by default. */
  layout?: FileDropLayout;
  /** The file picker button's look; `tonal` by default. */
  buttonVariant?: FileDropButtonVariant;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/**
 * A page region that takes files dropped anywhere on it, with a scrim, a dashed outline and a label
 * while files are over it. A regular button opens the file picker for keyboard and touch; files
 * can also be pasted into the focused drop target. Every path goes through the same type and size rules.
 */
export function FileDrop({ accept, multiple = false, maxSize, onFiles, onReject, label, buttonLabel, dropLabel, children, actionPlacement = 'start', layout = 'stack', buttonVariant = 'tonal', className, ref }: FileDropProps) {
  const take = (files: File[]) => sortFiles(files, { accept, maxSize, multiple, onFiles, onReject });

  const onDrop = async (event: { items: DropItem[] }) => {
    take(await Promise.all(event.items.filter(isFileDropItem).map((item) => item.getFile())));
  };

  const action = (
    <div className="kit-file-drop__action">
      <FileTrigger acceptedFileTypes={accept} allowsMultiple={multiple} onSelect={(list) => take(list ? Array.from(list) : [])}>
        <Button variant={buttonVariant}>{buttonLabel}</Button>
      </FileTrigger>
    </div>
  );

  return (
    <DropZone ref={ref} aria-label={label} getDropOperation={() => 'copy'} onDrop={onDrop} className={cx('kit-file-drop', className)} data-layout={layout}>
      {actionPlacement === 'start' && action}
      {children}
      {actionPlacement === 'end' && action}
      <div className="kit-file-drop__overlay" aria-hidden="true">
        <span className="kit-file-drop__label">{dropLabel ?? label}</span>
      </div>
    </DropZone>
  );
}
