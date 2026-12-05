import { type Ref } from 'react';
type Props = {
    /** Receives the first editable segment, so a press on the field's padding can focus it. */
    firstRef?: Ref<HTMLDivElement>;
    slot?: 'start' | 'end';
};
/** The editable segments of a date or time, one focusable spin button per part (React Aria `DateInput`). */
export declare function Segments({ firstRef, slot }: Props): import("react").JSX.Element;
export {};
