import { cache } from "react";
import { PHASE1_CATALOG } from "@/lib/catalog";
import { DEFAULT_CONTENT_LOCALE, type ContentLocale } from "@/lib/i18n/locales";
import {
  buildSidebarFromCatalog,
  type CatalogNavBuild,
} from "@/lib/nav/build-from-catalog";
import { registerNoteHrefIndex } from "@/lib/nav/note-hrefs";
import { loadTopicNavSlice } from "@/lib/parse/load-nav-slice";
import type { ParsedTopic } from "@/lib/parse/parse";

function buildNavForLocaleUncached(locale: ContentLocale): CatalogNavBuild {
  const parsedByBasename = new Map<string, ParsedTopic>();
  const basenames = [
    ...new Set(
      PHASE1_CATALOG.map((node) => node.markdownBasename).filter(
        (b): b is string => Boolean(b),
      ),
    ),
  ];

  for (const basename of basenames) {
    parsedByBasename.set(basename, loadTopicNavSlice(basename, locale));
  }

  const build = buildSidebarFromCatalog(
    PHASE1_CATALOG,
    parsedByBasename,
    locale,
  );
  registerNoteHrefIndex(locale, PHASE1_CATALOG, build);
  return build;
}

/** Notes search corpus — lazy; same cost as before, deferred until first call. */
export const getHandbookNoteSearch = cache(
  (locale: ContentLocale = DEFAULT_CONTENT_LOCALE) =>
    getHandbookNav(locale).getNoteSearch(),
);

export const getHandbookNav = cache(
  (locale: ContentLocale = DEFAULT_CONTENT_LOCALE): CatalogNavBuild =>
    buildNavForLocaleUncached(locale),
);
