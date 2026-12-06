import type { CSSProperties } from 'react';
import { VisuallyHidden } from 'react-aria-components';
import { cx } from './cx';

/** A block that holds a component's place while its data loads; hidden from assistive technology. */
export function Placeholder({ className, style }: { className?: string; style?: CSSProperties }) {
  return <span className={cx('kit-placeholder', className)} style={style} aria-hidden="true" />;
}

/** The loading words, announced as a status and otherwise hidden. */
export function LoadingStatus({ words }: { words: string }) {
  return (
    <VisuallyHidden elementType="span" role="status">
      {words}
    </VisuallyHidden>
  );
}
