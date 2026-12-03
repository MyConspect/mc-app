import { cache } from "react";
import { PHASE1_CATALOG } from "@/lib/catalog";
import { DEFAULT_CONTENT_LOCALE, type ContentLocale } from "@/lib/i18n/locales";
import {
  buildSidebarFromCatalog,
  type CatalogNavBuild,
} from "@/lib/nav/build-from-catalog";
import { handbookNavCacheStamp } from "@/lib/nav/handbook-nav-cache";
import { registerNoteHrefIndex } from "@/lib/nav/note-hrefs";
import { loadTopicNavSlice } from "@/lib/parse/load-nav-slice";
import type { ParsedTopic } from "@/lib/parse/parse";

type ProcessNavEntry = {
  readonly stamp: string;
  readonly build: CatalogNavBuild;
};

const globalForHandbookNav = globalThis as typeof globalThis & {
  __handbookNavProcessCache?: Map<ContentLocale, ProcessNavEntry>;
};

function processNavCache(): Map<ContentLocale, ProcessNavEntry> {
  globalForHandbookNav.__handbookNavProcessCache ??= new Map();
  return globalForHandbookNav.__handbookNavProcessCache;
}

export function clearHandbookNavProcessCache(): void {
  processNavCache().clear();
}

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

function getHandbookNavProcessCached(locale: ContentLocale): CatalogNavBuild {
  const stamp = handbookNavCacheStamp(locale);
  const store = processNavCache();
  const hit = store.get(locale);
  if (hit?.stamp === stamp) {
    return hit.build;
  }
  const build = buildNavForLocaleUncached(locale);
  store.set(locale, { stamp, build });
  return build;
}

/** Notes search corpus — lazy; same cost as before, deferred until first call. */
export const getHandbookNoteSearch = cache(
  (locale: ContentLocale = DEFAULT_CONTENT_LOCALE) =>
    getHandbookNav(locale).getNoteSearch(),
);

export const getHandbookNav = cache(
  (locale: ContentLocale = DEFAULT_CONTENT_LOCALE): CatalogNavBuild =>
    getHandbookNavProcessCached(locale),
);
