/** Study locales — parse/nav/search built once per locale; row `label` is already localized. */
export const CONTENT_LOCALES = ["en", "ru"] as const;

export type ContentLocale = (typeof CONTENT_LOCALES)[number];

export const DEFAULT_CONTENT_LOCALE: ContentLocale = "en";

export function isContentLocale(value: string): value is ContentLocale {
  return (CONTENT_LOCALES as readonly string[]).includes(value);
}
