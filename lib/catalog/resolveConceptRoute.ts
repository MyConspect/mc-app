import { resolveConceptId } from "@/lib/nav/conceptHash";
import { isConceptGroupSectionId } from "@/lib/nav/conceptGroupSection";
import { pickCanonicalConceptOwnerTopicSlug } from "./conceptOwner";
import { getSubject, topicsForCluster, type TrackId } from "./index";
import { getGroupedTopic } from "./topicPath";
import { topicFromConspectSegments } from "./topicPath";
import { loadTopicPage } from "@/lib/parse";
import type { Locale } from "@/lib/i18n/locales";

export async function resolveConceptOnFlatTopicSegment(
  track: string,
  topicSegment: string,
  conceptSegment: string,
  locale: Locale,
): Promise<{ topicSlug: string; conceptId: string } | null> {
  if (isConceptGroupSectionId(conceptSegment)) {
    return null;
  }
  const topic = topicFromConspectSegments(track, [topicSegment]);
  if (!topic) {
    return null;
  }
  const loaded = await loadTopicPage(track, topic.slug, locale);
  if (!loaded) {
    return null;
  }
  const conceptId =
    resolveConceptId(conceptSegment, loaded.parsed.concepts) || "";
  if (!conceptId) {
    return null;
  }
  return { topicSlug: topic.slug, conceptId };
}

export async function resolveConceptOnGroupedTopicSegment(
  track: string,
  subjectSlug: string,
  clusterId: string,
  conceptSegment: string,
  locale: Locale,
): Promise<{ topicSlug: string; conceptId: string } | null> {
  const topic = getGroupedTopic(track, subjectSlug, clusterId);
  if (!topic) {
    return null;
  }
  if (isConceptGroupSectionId(conceptSegment)) {
    return null;
  }
  const loaded = await loadTopicPage(track, topic.slug, locale);
  if (!loaded) {
    return null;
  }
  const conceptId =
    resolveConceptId(conceptSegment, loaded.parsed.concepts) || "";
  if (!conceptId) {
    return null;
  }
  return { topicSlug: topic.slug, conceptId };
}

/**
 * `/track/subject-slug/concept` when the concept lives under one cluster topic
 * on that subject hub (e.g. CS Data Structures → `array` on the linear topic).
 */
export async function resolveConceptOnSubjectHubShorthand(
  track: string,
  subjectSlug: string,
  conceptSegment: string,
  locale: Locale,
): Promise<{ topicSlug: string; conceptId: string } | null> {
  if (isConceptGroupSectionId(conceptSegment)) {
    return null;
  }
  const subject = getSubject(track as TrackId, subjectSlug);
  if (!subject) {
    return null;
  }
  if (getGroupedTopic(track, subjectSlug, conceptSegment)) {
    return null;
  }
  const owners: { topicSlug: string; conceptId: string }[] = [];
  for (const cluster of subject.clusters) {
    for (const topic of topicsForCluster(subject, cluster.id)) {
      const loaded = await loadTopicPage(track, topic.slug, locale);
      if (!loaded) {
        continue;
      }
      const conceptId =
        resolveConceptId(conceptSegment, loaded.parsed.concepts) || "";
      if (!conceptId) {
        continue;
      }
      owners.push({ topicSlug: topic.slug, conceptId });
    }
  }
  const topicSlug = pickCanonicalConceptOwnerTopicSlug(
    conceptSegment,
    owners.map((item) => item.topicSlug),
  );
  if (!topicSlug) {
    return null;
  }
  const match = owners.find((item) => item.topicSlug === topicSlug);
  return match ?? null;
}

export async function resolveConceptOnClusterSegment(
  track: string,
  subjectSlug: string,
  segment: string,
  locale: Locale,
): Promise<{ topicSlug: string; conceptId: string } | null> {
  const flat = await resolveConceptOnFlatTopicSegment(
    track,
    subjectSlug,
    segment,
    locale,
  );
  if (flat) {
    return flat;
  }
  return resolveConceptOnSubjectHubShorthand(
    track,
    subjectSlug,
    segment,
    locale,
  );
}
