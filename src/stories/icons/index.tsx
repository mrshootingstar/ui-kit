import { Icon as KitIcon } from '../../components/Icon';
import { symbols } from './symbols';

export type SymbolName = keyof typeof symbols;

/** Story glyphs: Material Symbols passed to the kit's Icon as plain SVG. The kit itself ships no icon set. */
export function Icon({ name, label, className }: { name: SymbolName; label?: string; className?: string }) {
  return (
    <KitIcon
      label={label}
      className={className}
      glyph={
        <svg viewBox="0 -960 960 960" fill="currentColor" focusable="false" aria-hidden="true">
          <path d={symbols[name]} />
        </svg>
      }
    />
  );
}

export { symbols };
