import { NavHubBrowseIndex } from "@/components/catalog";
import { HANDBOOK_INDEX_MAIN_PAD } from "@/components/topic/conceptIndexStyles";
import { navChildBrowseCards } from "@/lib/catalog";
import { FALLBACK_NOTE_BADGE } from "@/lib/i18n/chrome";
import type { Locale } from "@/lib/i18n/locales";
import { localizeBrowseCards } from "@/lib/topic-page/localizeBrowseCards";
import type { LoadedTopicPage } from "@/lib/topic-page/topicPageBySlug.types";

export function TrackNavHubPageBySlug({
  locale,
  loaded,
}: {
  readonly locale: Locale;
  readonly loaded: LoadedTopicPage;
}) {
  const hubCards = localizeBrowseCards(
    locale,
    navChildBrowseCards(loaded.topic),
  );

  return (
    <main
      className={`handbook-subject-main flex min-h-0 w-full max-w-none flex-1 flex-col ${HANDBOOK_INDEX_MAIN_PAD}`}
    >
      {loaded.usedFallback ? (
        <p className="mb-4 text-sm text-amber-700 dark:text-amber-300">
          {FALLBACK_NOTE_BADGE[locale]}
        </p>
      ) : null}
      {hubCards.length > 0 ? <NavHubBrowseIndex items={hubCards} /> : null}
    </main>
  );
}