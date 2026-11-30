import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getGroupedTopic,
  groupedTopicRouteParams,
  isTrackId,
  topicHref,
} from "@/lib/catalog";
import {
  flatConceptRouteParams,
  subjectHubShorthandConceptRouteParams,
} from "@/lib/catalog/conceptRouteParams";
import { resolveConceptOnClusterSegment } from "@/lib/catalog/resolveConceptRoute";
import { isLocale, localeStaticParams } from "@/lib/i18n/locales";
import { withLocale } from "@/lib/i18n/paths";
import { conceptPathHref } from "@/lib/nav/conceptPath";
import { loadTopicPage } from "@/lib/parse";
import TopicPageBySlug from "../../topicPageBySlug";

export const dynamicParams = false;

export function generateStaticParams() {
  const conceptParams = new Map<
    string,
    { track: string; slug: string; concept: string }
  >();
  for (const param of [
    ...flatConceptRouteParams(),
    ...subjectHubShorthandConceptRouteParams(),
  ]) {
    conceptParams.set(`${param.track}/${param.slug}/${param.concept}`, param);
  }
  return localeStaticParams().flatMap(({ locale }) => [
    ...groupedTopicRouteParams().map((param) => ({
      locale,
      track: param.track,
      slug: param.subject,
      cluster: param.cluster,
    })),
    ...[...conceptParams.values()].map((param) => ({
      locale,
      track: param.track,
      slug: param.slug,
      cluster: param.concept,
    })),
  ]);
}

type GroupedTopicPageProps = {
  params: Promise<{
    locale: string;
    track: string;
    slug: string;
    cluster: string;
  }>;
};

export async function generateMetadata({
  params,
}: GroupedTopicPageProps): Promise<Metadata> {
  const {
    locale: localeParam,
    track,
    slug: subjectSlug,
    cluster,
  } = await params;
  if (!isLocale(localeParam)) {
    return { title: "Not found" };
  }
  const locale = localeParam;
  const grouped = getGroupedTopic(track, subjectSlug, cluster);
  if (grouped) {
    const canonical = withLocale(locale, topicHref(grouped));
    const loaded = await loadTopicPage(track, grouped.slug, locale);
    if (!loaded) {
      return { title: "Not found", alternates: { canonical } };
    }
    return {
      title: loaded.parsed.title,
      description: loaded.parsed.description,
      alternates: {
        canonical,
        languages: {
          en: withLocale("en", topicHref(grouped)),
          ru: withLocale("ru", topicHref(grouped)),
        },
      },
    };
  }
  const conceptOnSegment = await resolveConceptOnClusterSegment(
    track,
    subjectSlug,
    cluster,
    locale,
  );
  if (!conceptOnSegment) {
    return { title: "Not found" };
  }
  const loaded = await loadTopicPage(track, conceptOnSegment.topicSlug, locale);
  if (!loaded) {
    return { title: "Not found" };
  }
  const openConcept = loaded.parsed.concepts.find(
    (item) => item.id === conceptOnSegment.conceptId,
  );
  const topicPath = topicHref(loaded.topic);
  const canonical = withLocale(
    locale,
    conceptPathHref(topicPath, conceptOnSegment.conceptId),
  );
  return {
    title: openConcept?.title ?? loaded.parsed.title,
    description: loaded.parsed.description,
    alternates: {
      canonical,
      languages: {
        en: withLocale(
          "en",
          conceptPathHref(topicPath, conceptOnSegment.conceptId),
        ),
        ru: withLocale(
          "ru",
          conceptPathHref(topicPath, conceptOnSegment.conceptId),
        ),
      },
    },
  };
}

export default async function GroupedTopicPage({
  params,
}: GroupedTopicPageProps) {
  const {
    locale: localeParam,
    track: trackId,
    slug: subjectSlug,
    cluster,
  } = await params;
  if (!isLocale(localeParam) || !isTrackId(trackId)) {
    notFound();
  }
  const track = trackId;
  const grouped = getGroupedTopic(track, subjectSlug, cluster);
  if (grouped) {
    return (
      <TopicPageBySlug
        locale={localeParam}
        trackId={track}
        slug={grouped.slug}
      />
    );
  }
  const conceptOnSegment = await resolveConceptOnClusterSegment(
    track,
    subjectSlug,
    cluster,
    localeParam,
  );
  if (conceptOnSegment) {
    return (
      <TopicPageBySlug
        locale={localeParam}
        trackId={track}
        slug={conceptOnSegment.topicSlug}
        pathConceptId={conceptOnSegment.conceptId}
      />
    );
  }
  notFound();
}
