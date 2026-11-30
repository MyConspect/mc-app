import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { groupedConceptRouteParams } from "@/lib/catalog/conceptRouteParams";
import { resolveConceptOnGroupedTopicSegment } from "@/lib/catalog/resolveConceptRoute";
import { isTrackId, topicHref } from "@/lib/catalog";
import { conceptPathHref } from "@/lib/nav/conceptPath";
import { isLocale, localeStaticParams } from "@/lib/i18n/locales";
import { withLocale } from "@/lib/i18n/paths";
import { loadTopicPage } from "@/lib/parse";
import TopicPageBySlug from "../../../topicPageBySlug";

export const dynamicParams = false;

export function generateStaticParams() {
  return localeStaticParams().flatMap(({ locale }) =>
    groupedConceptRouteParams().map((param) => ({
      locale,
      track: param.track,
      slug: param.slug,
      cluster: param.cluster,
      concept: param.concept,
    })),
  );
}

type Props = {
  params: Promise<{
    locale: string;
    track: string;
    slug: string;
    cluster: string;
    concept: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: localeParam, track, slug, cluster, concept } = await params;
  if (!isLocale(localeParam)) {
    return { title: "Not found" };
  }
  const resolved = await resolveConceptOnGroupedTopicSegment(
    track,
    slug,
    cluster,
    concept,
    localeParam,
  );
  if (!resolved) {
    return { title: "Not found" };
  }
  const loaded = await loadTopicPage(track, resolved.topicSlug, localeParam);
  if (!loaded) {
    return { title: "Not found" };
  }
  const openConcept = loaded.parsed.concepts.find(
    (item) => item.id === resolved.conceptId,
  );
  const topicPath = topicHref(loaded.topic);
  const canonical = withLocale(
    localeParam,
    conceptPathHref(topicPath, resolved.conceptId),
  );
  return {
    title: openConcept?.title ?? loaded.parsed.title,
    description: loaded.parsed.description,
    alternates: { canonical },
  };
}

export default async function GroupedTopicConceptPage({ params }: Props) {
  const { locale: localeParam, track, slug, cluster, concept } = await params;
  if (!isLocale(localeParam) || !isTrackId(track)) {
    notFound();
  }
  const resolved = await resolveConceptOnGroupedTopicSegment(
    track,
    slug,
    cluster,
    concept,
    localeParam,
  );
  if (!resolved) {
    notFound();
  }
  return (
    <TopicPageBySlug
      locale={localeParam}
      trackId={track}
      slug={resolved.topicSlug}
      pathConceptId={resolved.conceptId}
    />
  );
}
