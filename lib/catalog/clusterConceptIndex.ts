import { loadTopicOutline, type ConceptOutline } from "@/lib/parse";
import type { Locale } from "@/lib/i18n/locales";
import { DEFAULT_LOCALE } from "@/lib/i18n/locales";
import { stripLocalePrefix, withLocale } from "@/lib/i18n/paths";
import { conceptGroupSectionDomId } from "@/lib/nav/conceptGroupSection";
import { areRedundantNavTitles, sameTitle } from "@/lib/nav/navUtils";
import {
  getSubject,
  getTopic,
  subjectHref,
  topicFromConspectSegments,
  topicHref,
  topicsForCluster,
  type BrowseCard,
  type Subject,
  type Topic,
  type TopicCluster,
} from "./index";
import { filterConspectTheoryOutline } from "./conspectInterviewGroup";
import { titleTwinTopicForCluster } from "./titleTwinTopic";
export { titleTwinTopicForCluster } from "./titleTwinTopic";
import {
  clusterIdsRolledUnderTitleTwinParent,
  subjectClustersForTitleTwinRollup,
} from "./titleTwinClusterRollup";
export {
  clusterIdsRolledUnderTitleTwinParent,
  subjectClustersForTitleTwinRollup,
} from "./titleTwinClusterRollup";

export type SubjectClusterSection = {
  readonly cluster: TopicCluster;
  readonly items: readonly BrowseCard[];
  /** Localized destination for the cluster section title (topic or subject hash). */
  readonly headingHref?: string;
};

function orderedGroupLabels(outline: readonly ConceptOutline[]): string[] {
  const labels: string[] = [];
  const seen = new Set<string>();
  for (const entry of outline) {
    const label = entry.group?.trim();
    if (!label || seen.has(label)) {
      continue;
    }
    seen.add(label);
    labels.push(label);
  }
  return labels;
}

function theoryOutline(outline: readonly ConceptOutline[]): ConceptOutline[] {
  return [...filterConspectTheoryOutline(outline)];
}

export type ConceptIndexBrowseCardsOptions = {
  /** Subject hub path for `concept-group-*` hashes (sidebar and cluster drilldown). */
  readonly groupHashBase?: string;
  /** Parent index already shows the topic `h3` (nested multi-topic expansion). */
  readonly omitLeadingUngroupedHeading?: boolean;
};

function subjectPathForGroupedTopic(
  topic: Topic,
  locale: Locale,
): string | undefined {
  const grouping = topic.grouping;
  if (!grouping) {
    return undefined;
  }
  const subject = getSubject(topic.track, grouping.subject);
  if (!subject) {
    return undefined;
  }
  return withLocale(locale, subjectHref(subject));
}

function skipsRedundantConceptTitle(
  cluster: TopicCluster,
  topic: Topic,
): (title: string) => boolean {
  return (title) =>
    sameTitle(cluster.title, title) ||
    sameTitle(topic.title, title) ||
    areRedundantNavTitles(cluster.title, title) ||
    areRedundantNavTitles(topic.title, title);
}

function theoryConceptBrowseCard(
  entry: ConceptOutline,
  topicPath: string,
  skipTitle: (title: string) => boolean,
): BrowseCard | undefined {
  if (skipTitle(entry.title)) {
    return undefined;
  }
  return {
    href: `${topicPath}#${entry.id}`,
    title: entry.title,
    description: "",
  };
}

/** Replace a lone topic row that repeats the cluster title with grouped index rows. */
export function conceptIndexBrowseCardsForTopic(
  cluster: TopicCluster,
  topic: Topic,
  locale: Locale = DEFAULT_LOCALE,
  options?: ConceptIndexBrowseCardsOptions,
): readonly BrowseCard[] {
  const outline = loadTopicOutline(topic, locale);
  if (outline.length === 0) {
    return [];
  }
  const skipTitle = skipsRedundantConceptTitle(cluster, topic);
  const topicPath = withLocale(locale, topicHref(topic));
  const groupHashBase =
    options?.groupHashBase ??
    subjectPathForGroupedTopic(topic, locale) ??
    topicPath;
  const theory = theoryOutline(outline);
  const theoryGroupLabels = orderedGroupLabels(theory);
  const cards: BrowseCard[] = [];

  if (theoryGroupLabels.length > 0) {
    const ungrouped: BrowseCard[] = [];
    for (const entry of theory) {
      if (entry.group?.trim()) {
        continue;
      }
      const card = theoryConceptBrowseCard(entry, topicPath, skipTitle);
      if (card) {
        ungrouped.push(card);
      }
    }
    if (ungrouped.length > 0 && !options?.omitLeadingUngroupedHeading) {
      cards.push({
        href: topicPath,
        title: topic.title,
        description: "",
        indexRowKind: "group-heading",
      });
      cards.push(...ungrouped);
    } else if (ungrouped.length > 0) {
      cards.push(...ungrouped);
    }
    for (const title of theoryGroupLabels.filter(
      (label) => !skipTitle(label) && !sameTitle(cluster.title, label),
    )) {
      cards.push({
        href: `${groupHashBase}#${conceptGroupSectionDomId(title)}`,
        title,
        description: "",
        indexRowKind: "group-heading" as const,
      });
      for (const entry of theory) {
        if (entry.group?.trim() !== title) {
          continue;
        }
        const card = theoryConceptBrowseCard(entry, topicPath, skipTitle);
        if (card) {
          cards.push(card);
        }
      }
    }
  } else {
    cards.push(
      ...theory
        .filter((entry) => !skipTitle(entry.title))
        .map((entry) => ({
          href: `${topicPath}#${entry.id}`,
          title: entry.title,
          description: "",
        })),
    );
  }

  return cards;
}

/** Concept bullets when the standard expansion omits same-titled outline rows. */
function titleTwinResidualBrowseCards(
  cluster: TopicCluster,
  topic: Topic,
  locale: Locale,
): readonly BrowseCard[] {
  const outline = theoryOutline(loadTopicOutline(topic, locale));
  if (outline.length === 0) {
    return [];
  }
  const skipTitle = skipsRedundantConceptTitle(cluster, topic);
  const topicPath = withLocale(locale, topicHref(topic));
  const distinct = outline.filter((entry) => !skipTitle(entry.title));
  if (distinct.length > 0) {
    return distinct.map((entry) => ({
      href: `${topicPath}#${entry.id}`,
      title: entry.title,
      description: "",
    }));
  }
  return [];
}

function topicFromBrowseHref(href: string): Topic | undefined {
  const { path } = stripLocalePrefix(href);
  const segments = path.split("/").filter(Boolean);
  const track = segments[0];
  if (!track || segments.length < 2) {
    return undefined;
  }
  return (
    topicFromConspectSegments(track, segments.slice(1)) ??
    getTopic(track, segments[1]!)
  );
}

/** One catalog topic shares the cluster heading (e.g. Core → Core). */
function isTitleTwinClusterTopic(
  section: SubjectClusterSection,
  topic: Topic,
): boolean {
  const grouping = topic.grouping;
  if (!grouping) {
    return false;
  }
  const subject = getSubject(topic.track, grouping.subject);
  if (!subject) {
    return false;
  }
  return titleTwinTopicForCluster(subject, section.cluster.id) !== undefined;
}

/** Subject hub: first-level children under a title-twin cluster heading (## groups or top concepts). */
/** Shallow cluster index: markdown `##` group links only (no concept bullets). */
export function clusterIndexGroupHeadingItems(
  cluster: TopicCluster,
  topic: Topic,
  locale: Locale,
): readonly BrowseCard[] {
  const cards = conceptIndexBrowseCardsForTopic(cluster, topic, locale, {
    groupHashBase: withLocale(locale, topicHref(topic)),
    omitLeadingUngroupedHeading: true,
  });
  return cards
    .filter((item) => item.indexRowKind === "group-heading")
    .map(({ href, title, description }) => ({
      href,
      title,
      description: description ?? "",
    }));
}

export function attachTitleTwinHubChildLists(
  locale: Locale,
  section: SubjectClusterSection,
  subject?: Subject,
): SubjectClusterSection {
  const base = stripRedundantClusterTitleItems(section);
  const topicPath = base.headingHref ?? base.items[0]?.href;
  if (!topicPath) {
    return base;
  }
  const topic = topicFromBrowseHref(topicPath);
  if (!topic) {
    return base;
  }
  const groupHashBase = withLocale(locale, topicHref(topic));
  const cards = conceptIndexBrowseCardsForTopic(base.cluster, topic, locale, {
    groupHashBase,
    omitLeadingUngroupedHeading: true,
  });
  const groupHeadings = cards.filter(
    (item) => item.indexRowKind === "group-heading",
  );
  /** Flat bullet list under cluster `h2` — not nested concept rows (hub is one level deep). */
  let items: BrowseCard[] = groupHeadings.map((item) => ({
    href: item.href,
    title: item.title,
    description: item.description ?? "",
  }));
  if (subject) {
    for (const childId of clusterIdsRolledUnderTitleTwinParent(
      subject.slug,
      section.cluster.id,
    )) {
      const childCluster = subject.clusters.find(
        (entry) => entry.id === childId,
      );
      const childTopic = childCluster
        ? topicsForCluster(subject, childId)[0]
        : undefined;
      if (!childCluster || !childTopic) {
        continue;
      }
      items = [
        ...items,
        {
          href: withLocale(locale, topicHref(childTopic)),
          title: childCluster.title,
          description: "",
        },
      ];
    }
  }
  return {
    ...base,
    items,
    headingHref: base.headingHref ?? groupHashBase,
  };
}

export function stripRedundantClusterTitleItems(
  section: SubjectClusterSection,
): SubjectClusterSection {
  if (section.items.length === 1) {
    const [item] = section.items;
    const topic = topicFromBrowseHref(item.href);
    if (
      topic &&
      sameTitle(item.title, section.cluster.title) &&
      isTitleTwinClusterTopic(section, topic)
    ) {
      return {
        ...section,
        items: [],
        headingHref: section.headingHref ?? item.href,
      };
    }
    return section;
  }
  if (section.items.length <= 1) {
    return section;
  }
  const filtered = section.items.filter(
    (item) => !sameTitle(item.title, section.cluster.title),
  );
  if (filtered.length === section.items.length || filtered.length === 0) {
    return section;
  }
  return { ...section, items: filtered };
}

function expandTopicBrowseCards(
  locale: Locale,
  cluster: TopicCluster,
  topic: Topic,
  fallback: BrowseCard,
): readonly BrowseCard[] {
  const pseudoCluster: TopicCluster = {
    ...cluster,
    id: `${cluster.id}:${topic.slug}`,
    title: topic.title,
  };
  const expanded = conceptIndexBrowseCardsForTopic(
    pseudoCluster,
    topic,
    locale,
    {
      groupHashBase: subjectPathForGroupedTopic(topic, locale),
      omitLeadingUngroupedHeading: true,
    },
  );
  if (expanded.length > 0) {
    return expanded;
  }
  const residual = titleTwinResidualBrowseCards(pseudoCluster, topic, locale);
  if (residual.length > 0) {
    return residual;
  }
  return [fallback];
}

/** Subject-hub index: list catalog topics only — do not inline their concepts. */
function expandMultiTopicClusterSectionTopicsOnly(
  _locale: Locale,
  section: SubjectClusterSection,
): SubjectClusterSection[] {
  const items: BrowseCard[] = [];
  for (const card of section.items) {
    if (card.indexRowKind === "group-heading") {
      continue;
    }
    if (!card.title.trim()) {
      continue;
    }
    items.push({
      href: card.href,
      title: card.title,
      description: card.description ?? "",
    });
  }
  if (items.length === 0) {
    return [section];
  }
  return [{ ...section, items }];
}

/** Nested topic headings + concept rows (when index fits one pane). */
function expandMultiTopicClusterSectionNested(
  locale: Locale,
  section: SubjectClusterSection,
): SubjectClusterSection[] {
  const items: BrowseCard[] = [];
  for (const card of section.items) {
    if (card.indexRowKind === "group-heading") {
      continue;
    }
    const topic = topicFromBrowseHref(card.href);
    if (!topic) {
      continue;
    }
    const topicCards = expandTopicBrowseCards(
      locale,
      section.cluster,
      topic,
      card,
    );
    const childItems = topicCards.filter(
      (item) =>
        item.indexRowKind !== "group-heading" &&
        !sameTitle(item.title, card.title),
    );
    if (childItems.length > 0) {
      items.push({
        href: card.href,
        title: card.title,
        description: "",
        indexRowKind: "group-heading",
      });
      items.push(...childItems);
      continue;
    }
    if (topicCards.length > 0 || card.title.trim().length > 0) {
      items.push({
        href: card.href,
        title: card.title,
        description: card.description,
      });
      continue;
    }
    items.push(card);
  }
  if (items.length === 0) {
    return [section];
  }
  return [{ ...section, items }];
}

export type ClusterConceptIndexExpandOptions = {
  /** Multi-topic cluster rows on subject hub indexes (default: topic links only). */
  readonly multiTopicChildren?: "topics" | "nested";
  /** Title-twin hub: cluster link + markdown `##` groups only (no concept bullets). */
  readonly titleTwinGroupHeadingsOnly?: boolean;
};

/** Expand already-localized cluster sections (topic hrefs may include locale). */
export function expandClusterSectionsForConceptIndex(
  locale: Locale,
  sections: readonly SubjectClusterSection[],
  options?: ClusterConceptIndexExpandOptions,
): SubjectClusterSection[] {
  return sections
    .flatMap((section) =>
      expandClusterSectionForConceptIndex(locale, section, options),
    )
    .map(stripRedundantClusterTitleItems);
}

function expandClusterSectionForConceptIndex(
  locale: Locale,
  section: SubjectClusterSection,
  options?: ClusterConceptIndexExpandOptions,
): SubjectClusterSection[] {
  const { cluster, items } = section;
  if (items.length > 1) {
    return options?.multiTopicChildren === "nested"
      ? expandMultiTopicClusterSectionNested(locale, section)
      : expandMultiTopicClusterSectionTopicsOnly(locale, section);
  }
  if (items.length === 0) {
    return [section];
  }
  const [card] = items;
  const topic = topicFromBrowseHref(card.href);
  if (!topic) {
    return [section];
  }
  const cards = conceptIndexBrowseCardsForTopic(cluster, topic, locale, {
    groupHashBase: subjectPathForGroupedTopic(topic, locale),
    omitLeadingUngroupedHeading: true,
  });
  const groupHeadings = cards.filter(
    (item) => item.indexRowKind === "group-heading",
  );
  if (groupHeadings.length > 0 && options?.multiTopicChildren !== "nested") {
    return [
      {
        ...section,
        cluster,
        items: clusterIndexGroupHeadingItems(cluster, topic, locale),
      },
    ];
  }
  if (cards.length > 0) {
    return [{ ...section, cluster, items: cards }];
  }
  const residual = titleTwinResidualBrowseCards(cluster, topic, locale);
  if (residual.length > 0) {
    return [{ ...section, cluster, items: residual }];
  }
  if (isTitleTwinClusterTopic(section, topic)) {
    return [{ ...section, cluster, items: [] }];
  }
  const theory = theoryOutline(loadTopicOutline(topic, locale));
  if (theory.length > 0) {
    return [{ ...section, cluster, items: [] }];
  }
  return [section];
}
