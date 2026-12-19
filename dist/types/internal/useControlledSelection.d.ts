import { type RefObject, type SyntheticEvent } from 'react';
import type { FocusPort, TextRange, TextSelectionPort } from '../ports';
type TextControl = HTMLTextAreaElement | HTMLInputElement;
/**
 * Controlled selection for a native text control (#193). When `selection` changes, it is selected in the control
 * (on mount too); with `focusOnSelect`, a change after mount also moves focus back to the control, such as after a
 * toolbar press. The returned `onSelect` reports every selection the reader makes while the control has focus
 * (selecting, caret moves by keyboard or pointer, typing). The selection is applied only when it changes, so a value
 * update whose selection report arrives a render later never pulls the caret back.
 */
export declare function useControlledSelection<T extends TextControl>(control: RefObject<T | null>, { selection, onSelectionChange, focusOnSelect }: {
    selection?: TextRange;
    onSelectionChange?: (selection: TextRange) => void;
    focusOnSelect?: boolean;
}, ports: {
    selection: TextSelectionPort;
    focus: FocusPort;
}): (event: SyntheticEvent<T>) => void | undefined;
export {};
