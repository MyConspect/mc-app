import type {
  Crumb,
  NavCluster,
  NavConcept,
  NavSubject,
  NavTopic,
} from "@/lib/nav";
import {
  resolveConceptId,
  resolveConceptIdStrict,
} from "@/lib/nav/conceptHash";
import { isConceptGroupSectionId } from "@/lib/nav/conceptGroupSection";
import { navSubjectClusters } from "@/lib/nav/subjectClusters";
import { areRedundantNavTitles, sameTitle } from "@/lib/nav/navUtils";
import { clusterHubIndexTopic } from "@/lib/nav/titleTwinClusterNavigate";
import { isActiveHref, isConceptActiveOnPage } from "./active";

export function conceptById(
  concepts: readonly NavConcept[],
  id: string,
): NavConcept | undefined {
  if (!id) {
    return undefined;
  }
  return (
    concepts.find((concept) => concept.id === id) ??
    concepts.find((concept) => concept.id === resolveConceptId(id, concepts))
  );
}

function topicTreeHasConcept(topic: NavTopic, hashId: string): boolean {
  if (resolveConceptIdStrict(hashId, topic.concepts).length > 0) {
    return true;
  }
  for (const nested of topic.nestedTopics ?? []) {
    if (topicTreeHasConcept(nested, hashId)) {
      return true;
    }
  }
  return false;
}

export function clusterForConceptInSubject(
  subject: NavSubject,
  hashId: string,
): { cluster: NavCluster; topic: NavTopic } | undefined {
  if (!hashId) {
    return undefined;
  }
  for (const cluster of navSubjectClusters(subject)) {
    for (const topic of clusterNavTopicRoots(cluster)) {
      if (topicTreeHasConcept(topic, hashId)) {
        return { cluster, topic };
      }
    }
  }
  return undefined;
}

/** Resolves a concept id to the cluster/topic on the current pathname (disambiguates duplicate ids). */
export function clusterForConceptOnPathInSubject(
  subject: NavSubject,
  hashId: string,
  pathname: string,
): { cluster: NavCluster; topic: NavTopic } | undefined {
  if (!hashId) {
    return undefined;
  }
  for (const cluster of navSubjectClusters(subject)) {
    for (const topic of clusterNavTopicRoots(cluster)) {
      if (
        topicTreeHasConcept(topic, hashId) &&
        isActiveHref(pathname, topic.href.split("#")[0] ?? topic.href)
      ) {
        return { cluster, topic };
      }
    }
  }
  return undefined;
}

export function clusterNavTopicRoots(cluster: NavCluster): readonly NavTopic[] {
  return [
    ...cluster.topics,
    ...(cluster.nestedClusters?.flatMap((nested) => nested.topics) ?? []),
  ];
}

export function clusterHasActiveConcept(
  cluster: NavCluster,
  hashId: string,
): boolean {
  if (!hashId) {
    return false;
  }
  return clusterNavTopicRoots(cluster).some((topic) =>
    topicTreeHasConcept(topic, hashId),
  );
}

/** Topic href for a concept id in this cluster tree (first match). */
export function clusterActiveConceptTopicHref(
  cluster: NavCluster,
  hashId: string,
): string | null {
  if (!hashId) {
    return null;
  }
  for (const topic of clusterNavTopicRoots(cluster)) {
    if (topicTreeHasConcept(topic, hashId)) {
      return topic.href.split("#")[0] ?? topic.href;
    }
  }
  return null;
}

/** Concept hash matches only when the current page is that concept's topic URL. */
export function clusterHasActiveConceptOnPath(
  cluster: NavCluster,
  hashId: string,
  pathname: string,
): boolean {
  const topicHref = clusterActiveConceptTopicHref(cluster, hashId);
  if (!topicHref) {
    return false;
  }
  const conceptId =
    resolveConceptIdStrict(
      hashId,
      clusterNavTopicRoots(cluster).flatMap((topic) => topic.concepts),
    ) || hashId;
  return (
    isActiveHref(pathname, topicHref) ||
    isConceptActiveOnPage(pathname, topicHref, conceptId, conceptId)
  );
}

/** Breadcrumbs for a catalog cluster on a subject hub (`/track/subject#cluster-id`). */
export function subjectHubClusterCrumbs(
  cluster: NavCluster,
  subject: Pick<NavSubject, "href" | "flatNav">,
  pathname: string,
): readonly Crumb[] {
  const trail = clusterTrailCrumbs(cluster, subject);
  if (trail.length > 0) {
    return trail;
  }
  if (subject.flatNav) {
    return [];
  }
  if (isActiveHref(pathname, subject.href)) {
    return [
      {
        label: cluster.title,
        href: `${subject.href}#${cluster.id}`,
      },
    ];
  }
  return [];
}

export function clusterTrailCrumbs(
  cluster: NavCluster,
  subject?: Pick<NavSubject, "flatNav">,
): readonly Crumb[] {
  if (isConceptGroupSectionId(cluster.id)) {
    if (!cluster.title.trim()) {
      return [];
    }
    return [{ label: cluster.title, href: cluster.href }];
  }
  if (isTopicAliasCluster(cluster)) {
    return [];
  }
  if (subject?.flatNav) {
    return [];
  }
  if (!cluster.title.trim()) {
    return [];
  }
  return [{ label: cluster.title, href: cluster.href }];
}

export function isTopicAliasCluster(cluster: NavCluster): boolean {
  return Boolean(aliasTopicForCluster(cluster));
}

/** Multi-topic cluster hub index (e.g. `/databases/nosql` — breadcrumb leaf is the cluster). */
export function navMultiTopicClusterIndexOnPath(
  cluster: NavCluster,
  topic: NavTopic,
  pathname: string,
): boolean {
  if (
    clusterHubIndexTopic(cluster, topic) &&
    isActiveHref(pathname, topic.href)
  ) {
    return true;
  }
  return (
    isActiveHref(pathname, cluster.href) &&
    isActiveHref(topic.href, cluster.href)
  );
}

/** Cluster hub index URL (e.g. `/databases/nosql`) — no leaf `topicHref` pin. */
export function omitTopicPinOnClusterHubIndex(
  cluster: NavCluster,
  pathname: string,
): boolean {
  if (!isActiveHref(pathname, cluster.href)) {
    return false;
  }
  if (cluster.topics.length > 1) {
    return true;
  }
  return (
    (cluster.nestedClusters?.length ?? 0) > 0 && cluster.topics.length <= 1
  );
}

export function aliasTopicForCluster(
  cluster: NavCluster,
): NavTopic | undefined {
  const only = cluster.topics.length === 1 ? cluster.topics[0] : undefined;
  if (!only || !sameTitle(cluster.title, only.title)) {
    return undefined;
  }
  return only;
}

/** Subject already names this topic (CS Core) — breadcrumbs/sidebar stop at subject. */
export function omitTopicCrumbForSubjectAlias(
  subject: Pick<NavSubject, "title">,
  cluster: NavCluster,
  topic: NavTopic,
): boolean {
  return (
    areRedundantNavTitles(subject.title, topic.title) ||
    (isTopicAliasCluster(cluster) &&
      areRedundantNavTitles(subject.title, cluster.title))
  );
}
