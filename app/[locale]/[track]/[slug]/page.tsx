import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getSubject,
  isTrackId,
  topicRouteParams,
} from "@/lib/catalog";
import {
  canonicalHrefForTrackSlugPath,
  topicFromSoleSubjectClusterSlug,
} from "@/lib/catalog/resolveSoleSubjectClusterSlug";
import { catalogBlurb } from "@/lib/i18n/catalog";
import { isLocale, localeStaticParams } from "@/lib/i18n/locales";
import { withLocale } from "@/lib/i18n/paths";
import { loadTopicPage } from "@/lib/parse";
import TopicPageBySlug from "../topicPageBySlug";

export const dynamicParams = false;

export function generateStaticParams() {
  return localeStaticParams().flatMap(({ locale }) =>
    topicRouteParams().map((param) => ({
      locale,
      track: param.track,
      slug: param.topic,
    })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/[track]/[slug]">): Promise<Metadata> {
  const { locale: localeParam, track, slug } = await params;
  if (!isLocale(localeParam)) {
    return { title: "Not found" };
  }
  const locale = localeParam;
  const path = withLocale(locale, canonicalHrefForTrackSlugPath(track, slug));
  const alternates = {
    canonical: path,
    languages: {
      en: withLocale("en", canonicalHrefForTrackSlugPath(track, slug)),
      ru: withLocale("ru", canonicalHrefForTrackSlugPath(track, slug)),
    },
  };
  const subject = getSubject(track, slug);
  if (subject) {
    return {
      title: subject.title,
      description: catalogBlurb(locale, subject.blurb),
      alternates,
    };
  }
  const groupedTopic = topicFromSoleSubjectClusterSlug(track, slug);
  const loaded = await loadTopicPage(
    track,
    groupedTopic?.slug ?? slug,
    locale,
  );
  if (!loaded) {
    return { title: "Not found" };
  }
  return {
    title: loaded.parsed.title,
    description: loaded.parsed.description,
    alternates,
  };
}

export default async function TopicPage({
  params,
}: PageProps<"/[locale]/[track]/[slug]">) {
  const { locale: localeParam, track: trackId, slug } = await params;
  if (!isLocale(localeParam) || !isTrackId(trackId)) {
    notFound();
  }
  return (
    <TopicPageBySlug locale={localeParam} trackId={trackId} slug={slug} />
  );
}