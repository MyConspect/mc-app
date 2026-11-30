import type { Locale } from "@/lib/i18n/locales";
import { topicHref, type Topic, type TopicCluster } from "@/lib/catalog";
import { withLocale } from "@/lib/i18n/paths";
import { loadTopicOutline } from "@/lib/parse";
import { conceptGroupSectionDomId } from "./conceptGroupSection";
import type { NavTopic } from "./types";
import {
  groupNavConceptsByMarkdownGroup,
  navConceptsFromOutline,
} from "./topicMarkdownGroups";
import { isConspectInterviewGroupLabel } from "@/lib/catalog/conspectInterviewGroup";
import { areRedundantNavTitles } from "./navUtils";
import type { NavCluster, NavConcept } from "./types";

/** Sidebar group rows for a title-twin topic with markdown `group` labels (CSS Core, etc.). */
export function titleTwinMarkdownGroupClusters(
  _subjectPath: string,
  clusterTitle: string,
  topic: Topic,
  locale: Locale,
): readonly NavCluster[] {
  const topicPath = withLocale(locale, topicHref(topic));
  const outline = loadTopicOutline(topic, locale);
  if (outline.length === 0) {
    return [];
  }
  const grouped = groupNavConceptsByMarkdownGroup(
    navConceptsFromOutline(outline),
    topic.title,
    topic.slug,
  );
  const filtered = grouped.filter(
    (entry) =>
      entry.concepts.length > 0 &&
      !areRedundantNavTitles(clusterTitle, entry.label) &&
      !areRedundantNavTitles(topic.title, entry.label) &&
      !isConspectInterviewGroupLabel(entry.label),
  );
  const mergedByLabel = new Map<string, NavConcept[]>();
  const labelOrder: string[] = [];
  for (const entry of filtered) {
    if (!mergedByLabel.has(entry.label)) {
      labelOrder.push(entry.label);
      mergedByLabel.set(entry.label, []);
    }
    mergedByLabel.get(entry.label)!.push(...entry.concepts);
  }
  return labelOrder.map((label) => {
    const concepts = mergedByLabel.get(label) ?? [];
    const id = conceptGroupSectionDomId(label);
    return {
      id,
      title: label,
      href: `${topicPath}#${id}`,
      topics: [
        {
          slug: topic.slug,
          href: withLocale(locale, topicHref(topic)),
          title: label,
          blurb: "",
          concepts,
          hideSidebarConcepts: false,
        },
      ],
    };
  });
}

function indexTopicIntroNestedClusters(
  subjectPath: string,
  clusterTitle: string,
  indexCatalog: Topic,
  indexNav: NavTopic,
  locale: Locale,
): readonly NavCluster[] {
  const groupRows = titleTwinMarkdownGroupClusters(
    subjectPath,
    clusterTitle,
    indexCatalog,
    locale,
  );
  const promoted = groupRows.filter((row) => row.title !== "Overview");
  if (promoted.length > 0) {
    return promoted;
  }
  const topicPath = indexNav.href.split("#")[0] ?? indexNav.href;
  const introId = conceptGroupSectionDomId("Intro");
  return [
    {
      id: introId,
      title: indexNav.title,
      href: `${topicPath}#${introId}`,
      topics: [
        {
          ...indexNav,
          title: indexNav.title,
          concepts: indexNav.concepts,
        },
      ],
    },
  ];
}

/**
 * NoSQL-style multi-topic cluster: index topic `##` groups + sibling store topics
 * as nested cluster rows (same sidebar shape as SQL).
 */
export function multiTopicClusterMarkdownNestedClusters(
  subjectPath: string,
  clusterTitle: string,
  _cluster: TopicCluster,
  topics: readonly NavTopic[],
  indexCatalog: Topic,
  locale: Locale,
): readonly NavCluster[] {
  const indexNav = topics.find((topic) => topic.slug === indexCatalog.slug);
  if (!indexNav) {
    return [];
  }
  const nested: NavCluster[] = [
    ...indexTopicIntroNestedClusters(
      subjectPath,
      clusterTitle,
      indexCatalog,
      indexNav,
      locale,
    ),
  ];
  for (const topic of topics) {
    if (topic.slug === indexNav.slug) {
      continue;
    }
    nested.push({
      id: topic.slug,
      title: topic.title,
      href: topic.href,
      topics: [topic],
    });
  }
  return nested;
}
