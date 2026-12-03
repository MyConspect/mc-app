import type { ContentLocale } from "@/lib/i18n/locales";

/** Rebuild routes omit a locale prefix; keep helper for ported parse link rewriting. */
export function withLocale(_locale: ContentLocale, href: string): string {
  return href;
}