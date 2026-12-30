import type { ReactNode } from 'react';
import { type FieldClasses } from '../../internal';
export declare const pickerClasses: FieldClasses;
/** The filled container with the segments and the button that opens the calendar. */
export declare function PickerField({ label, isRequired, requiredLabel, icon, calendarLabel, children }: {
    label: ReactNode;
    isRequired?: boolean;
    requiredLabel: string;
    icon: ReactNode;
    calendarLabel: string;
    children: ReactNode;
}): import("react").JSX.Element;
/** The calendar popover, portalled into the field's theme boundary once that is measured. */
export declare function PickerPopover({ boundary, isMeasured, children }: {
    boundary: Element | undefined;
    isMeasured: boolean;
    children: ReactNode;
}): import("react").JSX.Element | null;
