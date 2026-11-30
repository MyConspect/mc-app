import {
  clusterTopicBrowseCards,
  getCluster,
  getSubject,
  isInterviewTasksTopic,
  isInterviewTopic,
  multiTopicClusterIndexTopic,
  type Topic,
} from "@/lib/catalog";
import { clusterIndexGroupHeadingItems } from "@/lib/catalog/clusterConceptIndex";
import type { Locale } from "@/lib/i18n/locales";
import type { TopicLeafConcept } from "./topicPageBySlug.types";
import {
  interviewTopicSubjectTitle,
  shouldShowTopicIndexTitle,
  topicClusterIndexHeading,
} from "@/lib/nav/navUtils";
import { localizeBrowseCards } from "./localizeBrowseCards";
import type { TopicLeafLayout } from "./topicPageBySlug.types";

export type ResolveTopicLeafLayoutInput = {
  readonly locale: Locale;
  readonly trackId: string;
  readonly topic: Topic;
  readonly parsedTitle: string;
  readonly pageConcepts: readonly TopicLeafConcept[];
  readonly pathConceptId: string;
  /** Topic uses grouped concept index (types hub outline merged). */
  readonly hasGroupedHubConcepts: boolean;
};

export function resolveTopicLeafLayout(
  input: ResolveTopicLeafLayoutInput,
): TopicLeafLayout {
  const { locale, trackId, topic, parsedTitle, pageConcepts, pathConceptId } =
    input;

  const isInterviewAccordion =
    isInterviewTopic(topic) && !isInterviewTasksTopic(topic);
  const groupedTheoryLayout =
    !isInterviewAccordion &&
    (input.hasGroupedHubConcepts ||
      pageConcepts.some((concept) => Boolean(concept.group)));
  const groupConceptSections =
    groupedTheoryLayout ||
    pageConcepts.some((concept) => Boolean(concept.interviewSection)) ||
    (isInterviewAccordion &&
      pageConcepts.some((concept) => Boolean(concept.group)));

  const topicIndexHeading = topicClusterIndexHeading(
    locale,
    topic,
    parsedTitle,
  );
  const showTopicIndexTitle = shouldShowTopicIndexTitle(
    topicIndexHeading,
    pageConcepts,
    groupConceptSections,
  );
  const indexHeading = showTopicIndexTitle ? topicIndexHeading : "";

  const grouping = topic.grouping;
  const catalogSubject = grouping
    ? getSubject(trackId, grouping.subject)
    : undefined;
  const catalogCluster =
    catalogSubject && grouping
      ? getCluster(catalogSubject, grouping.cluster)
      : undefined;
  const clusterIndexTopic =
    catalogSubject && catalogCluster
      ? multiTopicClusterIndexTopic(catalogSubject, catalogCluster)
      : undefined;
  const isMultiTopicClusterIndexPage = clusterIndexTopic?.slug === topic.slug;
  const hasGroupedTheory = pageConcepts.some((concept) =>
    Boolean(concept.group),
  );
  const clusterIndexTopicCards =
    catalogSubject && catalogCluster && isMultiTopicClusterIndexPage
      ? localizeBrowseCards(
          locale,
          clusterTopicBrowseCards(catalogSubject, catalogCluster),
        )
      : [];
  const useClusterIndexLayout =
    isMultiTopicClusterIndexPage &&
    Boolean(catalogCluster) &&
    (hasGroupedTheory || clusterIndexTopicCards.length > 0);

  if (useClusterIndexLayout && catalogCluster) {
    const shallowKind = hasGroupedTheory ? "group-headings" : "topic-cards";
    const shallowItems =
      shallowKind === "group-headings"
        ? clusterIndexGroupHeadingItems(catalogCluster, topic, locale)
        : clusterIndexTopicCards;
    return {
      mode: "cluster-index",
      topic,
      concepts: pageConcepts,
      catalogCluster,
      shallowKind,
      shallowItems,
      showIndexTitle: showTopicIndexTitle,
      indexHeading,
      groupInterviewSections: groupConceptSections,
    };
  }

  const interviewAccordionIndex =
    isInterviewTopic(topic) && !isInterviewTasksTopic(topic);

  return {
    mode: "concept-list",
    topic,
    concepts: pageConcepts,
    pathConceptId,
    showIndexTitle: showTopicIndexTitle,
    indexHeading,
    groupInterviewSections: groupConceptSections,
    interviewAccordionIndex,
    topicTitle: interviewTopicSubjectTitle(topic, locale),
  };
}
