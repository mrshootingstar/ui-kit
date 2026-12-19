import type { ReactNode } from 'react';
import { I18nProvider } from 'react-aria-components';

export type LocaleProviderProps = {
  /** A BCP 47 tag, such as `fr-FR`. */
  locale: string;
  children: ReactNode;
};

/**
 * Sets the locale of every kit date, time and calendar component inside it: month and day names, first day of the
 * week, date order and 12- or 24-hour time. A change re-renders them. A field's own `locale` prop wins (#196).
 */
export function LocaleProvider({ locale, children }: LocaleProviderProps) {
  return <I18nProvider locale={locale}>{children}</I18nProvider>;
}

/** Sets `locale` for its children when given; otherwise they keep the inherited one. */
export function LocaleScope({ locale, children }: { locale?: string; children: ReactNode }) {
  return locale ? <LocaleProvider locale={locale}>{children}</LocaleProvider> : children;
}
