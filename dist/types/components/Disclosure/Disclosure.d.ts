import type { ReactNode, Ref } from 'react';
export type DisclosureProps = {
    title: ReactNode;
    isExpanded?: boolean;
    defaultExpanded?: boolean;
    onExpandedChange?: (isExpanded: boolean) => void;
    isDisabled?: boolean;
    /** The root element's DOM id, a stable anchor (such as for a link to `#id`); also its key in a disclosure group. */
    id?: string;
    /** One line under the title that stays readable while closed, such as "12 of 30 done". */
    summary?: ReactNode;
    /** Shown under the heading while closed too, such as a progress bar. */
    lead?: ReactNode;
    /** The heading level of the title, to fit the page outline. */
    headingLevel?: 2 | 3 | 4;
    children: ReactNode;
    className?: string;
    ref?: Ref<HTMLDivElement>;
    /** The trigger button, for moving focus to the section on arrival (`triggerRef.current.focus()`). */
    triggerRef?: Ref<HTMLButtonElement>;
};
/** Details behind a heading: the heading holds the button that opens and closes the panel. */
export declare function Disclosure({ title, summary, lead, headingLevel, children, className, triggerRef, ...rest }: DisclosureProps): import("react").JSX.Element;
