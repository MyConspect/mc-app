import { notFound } from "next/navigation";
import { catalogTopicSlugFromTrackPathSegment } from "@/lib/catalog/resolveSoleSubjectClusterSlug";
import {
  getSubject,
  getTrack,
  isNavHubTopic,
  type TrackId,
} from "@/lib/catalog";
import type { Locale } from "@/lib/i18n/locales";
import { loadTopicPage } from "@/lib/parse";
import { buildSubjectHubPageModel } from "@/lib/topic-page/buildSubjectHubPageModel";
import { SubjectHubPageBySlug } from "./subjectHubPageBySlug";
import { TrackNavHubPageBySlug } from "./trackNavHubPageBySlug";
import { TopicLeafPageBySlug } from "./topicLeafPageBySlug";

/**
 * Handbook topic router: subject hub → track nav hub → topic leaf.
 * Layout rules: `docs/handbook-topic-page-by-slug-refactor.prompt.md`
 */
export default async function TopicPageBySlug({
  locale,
  trackId,
  slug,
  pathConceptId = "",
}: {
  readonly locale: Locale;
  readonly trackId: TrackId;
  readonly slug: string;
  readonly pathConceptId?: string;
}) {
  const track = getTrack(trackId);
  const subject = getSubject(trackId, slug);
  if (subject && track) {
    const model = await buildSubjectHubPageModel({
      locale,
      trackId,
      subject,
    });
    return <SubjectHubPageBySlug locale={locale} model={model} />;
  }

  const topicSlug = catalogTopicSlugFromTrackPathSegment(trackId, slug);
  const loaded = await loadTopicPage(trackId, topicSlug, locale);
  if (!loaded || !track) {
    notFound();
  }

  if (isNavHubTopic(loaded.topic)) {
    return <TrackNavHubPageBySlug locale={locale} loaded={loaded} />;
  }

  return (
    <TopicLeafPageBySlug
      locale={locale}
      trackId={trackId}
      loaded={loaded}
      pathConceptId={pathConceptId}
    />
  );
}
