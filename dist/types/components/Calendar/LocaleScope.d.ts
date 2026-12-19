import type { ReactNode } from 'react';
export type LocaleProviderProps = {
    /** A BCP 47 tag, such as `fr-FR`. */
    locale: string;
    children: ReactNode;
};
/**
 * Sets the locale of every kit date, time and calendar component inside it: month and day names, first day of the
 * week, date order and 12- or 24-hour time. A change re-renders them. A field's own `locale` prop wins (#196).
 */
export declare function LocaleProvider({ locale, children }: LocaleProviderProps): import("react").JSX.Element;
/** Sets `locale` for its children when given; otherwise they keep the inherited one. */
export declare function LocaleScope({ locale, children }: {
    locale?: string;
    children: ReactNode;
}): string | number | bigint | boolean | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | import("react").JSX.Element | null | undefined;
