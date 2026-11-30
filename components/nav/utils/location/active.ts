import {
  coreBrowserConceptSection,
  isCoreBrowserTopicSlug,
} from "@/lib/catalog/coreBrowserHub";
import type {
  NavCluster,
  NavConcept,
  NavGroup,
  NavSubject,
  NavTopic,
} from "@/lib/nav";
import {
  conceptGroupSectionDomId,
  isConceptGroupSectionId,
} from "@/lib/nav/conceptGroupSection";
import { parseHandbookHashFragment } from "@/lib/nav/handbookHash";
import { findNavClusterInSubject } from "@/lib/nav/findNavCluster";
import { navSubjectClusters } from "@/lib/nav/subjectClusters";
import {
  flattenNavTopics,
  navTopicAtPath,
  navTopicTreeContainsHref,
  navTopicTrailAtPath,
} from "@/lib/nav/topicTree";
import { isPathConceptOnTopic } from "@/lib/nav/pathConceptOnTopic";
import { hashIdFrom } from "@/lib/nav/navUtils";
import {
  conceptIdFromPathname,
  conceptPathHref,
  isConceptLeafPathname,
  splitTopicAndConceptPath,
} from "@/lib/nav/conceptPath";
import { splitHref } from "@/lib/nav/search";
import {
  getSubject,
  isTrackId,
  subjectHref,
  topicHref as catalogTopicHref,
  topicFromConspectSegments,
} from "@/lib/catalog";
import { getGroupedTopic } from "@/lib/catalog/topicPath";
import { resolveNavConceptId } from "@/lib/nav/conceptHash";
import { stripLocalePrefix, withLocale } from "@/lib/i18n/paths";
import {
  handbookLogicalPathname,
  isSectionHomePathname,
} from "@/lib/i18n/sectionPaths";
import {
  aliasTopicForCluster,
  clusterForConceptInSubject,
  clusterForConceptOnPathInSubject,
  conceptById,
  navMultiTopicClusterIndexOnPath,
  omitTopicPinOnClusterHubIndex,
} from "./shared";

export type NavLocation = {
  topicHref: string | null;
  subjectHref: string | null;
  clusterKey: string | null;
  sectionKey: string | null;
};

export function isHomePath(pathname: string): boolean {
  const { path } = stripLocalePrefix(pathname);
  return path === "/" || isSectionHomePathname(pathname);
}

export function isActiveHref(pathname: string, href: string): boolean {
  if (typeof pathname !== "string" || typeof href !== "string") {
    return false;
  }
  if (pathname.length === 0 || href.length === 0) {
    return false;
  }
  return handbookLogicalPathname(pathname) === handbookLogicalPathname(href);
}

function logicalNavPath(pathname: string): string {
  const { pathname: pathOnly } = splitHref(pathname);
  return handbookLogicalPathname(pathOnly);
}

function navPathsEqual(pathname: string, href: string): boolean {
  return logicalNavPath(pathname) === logicalNavPath(href);
}

function navPathUnderSubject(pathname: string, subjectHref: string): boolean {
  const logical = logicalNavPath(pathname);
  const hub = logicalNavPath(subjectHref);
  return logical === hub || logical.startsWith(`${hub}/`);
}

export function isActiveTrack(pathname: string, href: string): boolean {
  const current = handbookLogicalPathname(pathname);
  const target = handbookLogicalPathname(href);
  return current === target || current.startsWith(`${target}/`);
}

export function isConceptActiveOnPage(
  pathname: string,
  topicHref: string,
  conceptId: string,
  activeConceptId: string,
  concepts?: readonly { readonly id: string }[],
): boolean {
  if (activeConceptId.length === 0 || conceptId !== activeConceptId) {
    return false;
  }
  if (!concepts?.length) {
    if (navPathsEqual(pathname, topicHref)) {
      return true;
    }
    const split = splitTopicAndConceptPath(pathname);
    if (!split) {
      return false;
    }
    const topicPath = stripLocalePrefix(
      handbookLogicalPathname(topicHref),
    ).path;
    return (
      split.topicPath === topicPath && split.conceptSegment === activeConceptId
    );
  }
  return isPathConceptOnTopic(pathname, topicHref, conceptId, concepts);
}

/** Sidebar concept row: pathname match wins; then `activeConceptId` + path rules. */
export function isConceptLinkActive(
  highlightPathname: string,
  topicHref: string,
  conceptId: string,
  activeConceptId: string,
  concepts?: readonly { readonly id: string }[],
): boolean {
  const target = conceptPathHref(topicHref, conceptId);
  if (isActiveHref(highlightPathname, target)) {
    return true;
  }
  if (isConceptLeafPathname(highlightPathname)) {
    const pathConceptId = conceptIdFromPathname(highlightPathname, concepts);
    if (pathConceptId.length > 0) {
      if (pathConceptId !== conceptId) {
        return false;
      }
      if (!concepts?.length) {
        return true;
      }
      return isPathConceptOnTopic(
        highlightPathname,
        topicHref,
        conceptId,
        concepts,
      );
    }
  }
  return isConceptActiveOnPage(
    highlightPathname,
    topicHref,
    conceptId,
    activeConceptId,
    concepts,
  );
}

/** True when this topic row is the deepest nav match for the current pathname. */
export function navTopicRowIsLeafAtPath(
  topic: NavTopic,
  pathname: string,
): boolean {
  const trail = navTopicTrailAtPath(topic, pathname);
  if (!trail?.length) {
    return false;
  }
  return trail[trail.length - 1]?.slug === topic.slug;
}

/** True when a nested topic or concept row is the current target, not this topic link. */
export function topicHasDeeperNavSelection(
  pathname: string,
  topicHref: string,
  activeConceptId: string,
  nestedOnPath: boolean,
): boolean {
  if (nestedOnPath) {
    return true;
  }
  return activeConceptId.length > 0 && navPathsEqual(pathname, topicHref);
}

/** On mobile, only the deepest row in the path is pinned/highlighted as active. */
export function topicIsMobileNavLeaf(
  active: boolean,
  pathname: string,
  topicHref: string,
  activeConceptId: string,
  nestedOnPath: boolean,
): boolean {
  return (
    active &&
    !topicHasDeeperNavSelection(
      pathname,
      topicHref,
      activeConceptId,
      nestedOnPath,
    )
  );
}

export function clusterPathMatches(
  cluster: NavCluster,
  pathname: string,
): boolean {
  if (navPathsEqual(pathname, cluster.href)) {
    return true;
  }
  if (
    cluster.topics.some((topic) => navTopicTreeContainsHref(topic, pathname))
  ) {
    return true;
  }
  return (cluster.nestedClusters ?? []).some((nested) =>
    clusterPathMatches(nested, pathname),
  );
}

export function isOnSubjectPath(
  pathname: string,
  subject: NavSubject,
  activeConceptId = "",
): boolean {
  if (navPathsEqual(pathname, subject.href)) {
    return true;
  }
  for (const cluster of navSubjectClusters(subject)) {
    if (clusterPathMatches(cluster, pathname)) {
      return true;
    }
  }
  if (activeConceptId) {
    if (navPathsEqual(pathname, subject.href)) {
      return clusterForConceptInSubject(subject, activeConceptId) !== undefined;
    }
    return (
      clusterForConceptOnPathInSubject(subject, activeConceptId, pathname) !==
      undefined
    );
  }
  return false;
}

export function clusterKey(subjectHref: string, clusterId: string) {
  return `${handbookLogicalPathname(subjectHref)}#${clusterId}`;
}

function conceptInTopicTree(
  topic: NavTopic,
  hashId: string,
): NavConcept | undefined {
  const atRoot = conceptById(topic.concepts, hashId);
  if (atRoot) {
    return atRoot;
  }
  for (const nested of topic.nestedTopics ?? []) {
    const hit = conceptInTopicTree(nested, hashId);
    if (hit) {
      return hit;
    }
  }
  return undefined;
}

function conceptGroupLabelForFold(
  concept: NavConcept,
  topic: NavTopic,
): string | undefined {
  const fromNav = concept.group?.trim();
  if (fromNav) {
    return fromNav;
  }
  let currentGroup: string | undefined;
  const visit = (row: NavTopic): string | undefined => {
    for (const item of row.concepts) {
      if (item.group?.trim()) {
        currentGroup = item.group.trim();
      }
      if (item.id === concept.id) {
        return currentGroup;
      }
    }
    for (const nested of row.nestedTopics ?? []) {
      const hit = visit(nested);
      if (hit) {
        return hit;
      }
    }
    return undefined;
  };
  const orderedGroup = visit(topic);
  if (orderedGroup) {
    return orderedGroup;
  }
  if (isCoreBrowserTopicSlug(topic.slug)) {
    return coreBrowserConceptSection(concept.title);
  }
  return undefined;
}

/** Topic-page `#concept-group-*` folds use the topic path, not the subject hub hash. */
function foldClusterKeyOnTopicPage(
  topicPath: string,
  hashId: string,
  topic: NavTopic,
  catalogClusterKey: string,
  subject?: NavSubject,
): string {
  const { sectionId: hashSectionId, conceptId: hashConceptId } =
    parseHandbookHashFragment(hashId);
  if (hashSectionId && isConceptGroupSectionId(hashSectionId)) {
    return clusterKey(topicPath, hashSectionId);
  }
  if (isConceptGroupSectionId(hashId)) {
    return clusterKey(topicPath, hashId);
  }
  const effectiveHashId = hashConceptId || hashId;
  if (!effectiveHashId) {
    return catalogClusterKey;
  }
  const concept =
    conceptInTopicTree(topic, effectiveHashId) ??
    conceptById(
      navTopicAtPath(topic, topicPath)?.concepts ?? [],
      effectiveHashId,
    );
  const group = concept ? conceptGroupLabelForFold(concept, topic) : undefined;
  if (group) {
    return clusterKey(topicPath, conceptGroupSectionDomId(group));
  }
  if (subject) {
    for (const cluster of navSubjectClusters(subject)) {
      for (const nested of cluster.nestedClusters ?? []) {
        if (!isConceptGroupSectionId(nested.id)) {
          continue;
        }
        if (
          nested.topics.some((row) => conceptInTopicTree(row, effectiveHashId))
        ) {
          return clusterKey(topicPath, nested.id);
        }
      }
    }
  }
  return catalogClusterKey;
}

function activeTopicForPath(
  cluster: NavCluster,
  pathname: string,
): NavTopic | undefined {
  return deepestActiveTopicForPath(cluster, pathname);
}

/** Deepest nav topic for pathname (sibling pages under a hub), not merely a containing tree root. */
function topicHrefForNavLocation(
  pathname: string,
  hash: string,
  cluster: NavCluster,
  topic: NavTopic,
  href: string,
): string | null {
  if (
    hashIdFrom(hash).length === 0 &&
    navMultiTopicClusterIndexOnPath(cluster, topic, pathname)
  ) {
    return null;
  }
  return href;
}

function deepestActiveTopicForPath(
  cluster: NavCluster,
  pathname: string,
): NavTopic | undefined {
  for (const topic of cluster.topics) {
    const atPath = navTopicAtPath(topic, pathname);
    if (atPath) {
      return atPath;
    }
  }
  if (navPathsEqual(pathname, cluster.href)) {
    for (const nested of cluster.nestedClusters ?? []) {
      const topic = nested.topics[0];
      if (topic) {
        return topic;
      }
    }
  }
  for (const nested of cluster.nestedClusters ?? []) {
    const hit = deepestActiveTopicForPath(nested, pathname);
    if (hit) {
      return hit;
    }
  }
  return undefined;
}

export function sectionKey(subjectHref: string, sectionId: string) {
  return `${subjectHref}#${sectionId}`;
}

export function closedSectionKey(subjectHref: string, sectionId: string) {
  return `!${sectionKey(subjectHref, sectionId)}`;
}

export function closedSubjectKey(subjectHref: string) {
  return `!${subjectHref}`;
}

export function isSubjectForceClosed(
  subjectHref: string,
  openSubjectHref: string | null | undefined,
): boolean {
  return openSubjectHref === closedSubjectKey(subjectHref);
}

export function isNavSectionOpen(
  section: { readonly id: string; readonly defaultOpen?: boolean },
  subjectHref: string,
  foldSectionKey: string | null,
  forceOpen: boolean,
): boolean {
  const key = sectionKey(subjectHref, section.id);
  const closed = closedSectionKey(subjectHref, section.id);
  if (foldSectionKey === closed) {
    return false;
  }
  if (forceOpen) {
    return true;
  }
  if (foldSectionKey === key) {
    return true;
  }
  return section.defaultOpen ?? true;
}

export function isNavSectionCollapsible(section: {
  readonly defaultOpen?: boolean;
  readonly collapsible?: boolean;
}): boolean {
  return section.collapsible ?? section.defaultOpen !== undefined;
}

function navTopicMatchingPath(
  groups: readonly NavGroup[],
  pathname: string,
): { subject: NavSubject; topic: NavTopic } | undefined {
  for (const group of groups) {
    for (const entry of group.entries) {
      if (entry.kind !== "subject") {
        continue;
      }
      for (const cluster of navSubjectClusters(entry.subject)) {
        const visit = (topic: NavTopic): NavTopic | undefined => {
          if (navPathsEqual(pathname, topic.href)) {
            return topic;
          }
          for (const nested of topic.nestedTopics ?? []) {
            const hit = visit(nested);
            if (hit) {
              return hit;
            }
          }
          return undefined;
        };
        for (const topic of cluster.topics) {
          const hit = visit(topic);
          if (hit) {
            return { subject: entry.subject, topic: hit };
          }
        }
        for (const nestedCluster of cluster.nestedClusters ?? []) {
          for (const topic of nestedCluster.topics) {
            const hit = visit(topic);
            if (hit) {
              return { subject: entry.subject, topic: hit };
            }
          }
        }
      }
    }
  }
  return undefined;
}

function locationFromCatalogTopic(
  groups: readonly NavGroup[],
  pathname: string,
  hash: string,
  logicalPath: string,
): NavLocation | null {
  const clusterId =
    hashIdFrom(hash) ||
    splitTopicAndConceptPath(pathname)?.conceptSegment ||
    "";
  const { path, locale } = stripLocalePrefix(logicalPath);
  const segments = path.split("/").filter(Boolean);
  if (segments.length < 2 || !isTrackId(segments[0])) {
    return null;
  }
  const track = segments[0];
  const pathConcept = splitTopicAndConceptPath(pathname);
  const topicSegments = pathConcept ? segments.slice(1, -1) : segments.slice(1);
  const catalogTopic = topicFromConspectSegments(track, topicSegments);
  if (!catalogTopic?.grouping) {
    return null;
  }
  const subject = getSubject(track, catalogTopic.grouping.subject);
  if (!subject) {
    return null;
  }
  const subjectPath = withLocale(locale, subjectHref(subject));
  const groupedHref = withLocale(locale, catalogTopicHref(catalogTopic));
  const compoundHref = withLocale(locale, `/${track}/${catalogTopic.slug}`);
  const topicPath = navPathsEqual(pathname, compoundHref)
    ? compoundHref
    : navPathsEqual(pathname, groupedHref)
      ? groupedHref
      : compoundHref;
  const catalogClusterKey = clusterKey(
    subjectPath,
    catalogTopic.grouping.cluster,
  );
  const navHit = navTopicMatchingPath(groups, topicPath);
  let resolvedClusterKey = catalogClusterKey;
  if (clusterId) {
    if (isConceptGroupSectionId(clusterId)) {
      resolvedClusterKey = clusterKey(topicPath, clusterId);
    } else if (navHit) {
      resolvedClusterKey = foldClusterKeyOnTopicPage(
        logicalPath,
        clusterId,
        navHit.topic,
        catalogClusterKey,
        navHit.subject,
      );
    }
  }
  const navCluster =
    navHit &&
    navSubjectClusters(navHit.subject).find(
      (row) => row.id === catalogTopic.grouping.cluster,
    );
  const topicHref =
    navHit && navCluster
      ? topicHrefForNavLocation(
          pathname,
          hash,
          navCluster,
          navHit.topic,
          topicPath,
        )
      : topicPath;
  return {
    topicHref,
    subjectHref: subjectPath,
    clusterKey: resolvedClusterKey,
    sectionKey: null,
  };
}

function findUniqueNavConceptOwnerInSubject(
  subject: NavSubject,
  conceptSegment: string,
): { topicHref: string; clusterId: string } | null | undefined {
  let owner: { topicHref: string; clusterId: string } | null = null;
  const visitTopics = (
    topics: readonly NavTopic[],
    clusterId: string,
  ): boolean => {
    for (const topic of topics) {
      for (const row of flattenNavTopics(topic)) {
        const conceptId = resolveNavConceptId(conceptSegment, row.concepts);
        if (!conceptId) {
          continue;
        }
        if (owner) {
          return false;
        }
        owner = { topicHref: topic.href, clusterId };
      }
    }
    return true;
  };
  for (const cluster of subject.clusters) {
    if (!visitTopics(cluster.topics, cluster.id)) {
      return undefined;
    }
    for (const nested of cluster.nestedClusters ?? []) {
      if (!visitTopics(nested.topics, cluster.id)) {
        return undefined;
      }
    }
  }
  return owner;
}

function locationFromSubjectHubConceptShorthand(
  groups: readonly NavGroup[],
  pathname: string,
  logicalPath: string,
): NavLocation | null {
  const split = splitTopicAndConceptPath(pathname);
  if (!split) {
    return null;
  }
  const { path } = stripLocalePrefix(logicalPath);
  const segments = path.split("/").filter(Boolean);
  if (segments.length !== 3 || !isTrackId(segments[0])) {
    return null;
  }
  const track = segments[0]!;
  const subjectSlug = segments[1]!;
  const conceptSegment = split.conceptSegment;
  if (
    isConceptGroupSectionId(conceptSegment) ||
    getGroupedTopic(track, subjectSlug, conceptSegment)
  ) {
    return null;
  }
  for (const group of groups) {
    if (group.id !== track) {
      continue;
    }
    for (const entry of group.entries) {
      if (entry.kind !== "subject" || entry.subject.slug !== subjectSlug) {
        continue;
      }
      const owner = findUniqueNavConceptOwnerInSubject(
        entry.subject,
        conceptSegment,
      );
      if (owner === undefined || !owner) {
        return null;
      }
      return {
        topicHref: owner.topicHref,
        subjectHref: entry.subject.href,
        clusterKey: clusterKey(entry.subject.href, owner.clusterId),
        sectionKey: null,
      };
    }
  }
  return null;
}

export function locationForPath(
  groups: readonly NavGroup[],
  pathname: string,
  hash: string,
): NavLocation {
  const clusterId = hashIdFrom(hash);
  const logicalPath = logicalNavPath(pathname);
  let hubSubjectHref: string | null = null;
  for (const group of groups) {
    if (group.hubTopic && navPathsEqual(pathname, group.href)) {
      return {
        topicHref: group.href,
        subjectHref: null,
        clusterKey: null,
        sectionKey: null,
      };
    }
    if (
      group.leafTopic &&
      (navPathsEqual(pathname, group.href) ||
        navPathsEqual(pathname, group.leafTopic.href))
    ) {
      return {
        topicHref: group.leafTopic.href,
        subjectHref: null,
        clusterKey: null,
        sectionKey: null,
      };
    }
    for (const entry of group.entries) {
      switch (entry.kind) {
        case "topic":
          if (navPathsEqual(pathname, entry.topic.href)) {
            return {
              topicHref: entry.topic.href,
              subjectHref: null,
              clusterKey: null,
              sectionKey: null,
            };
          }
          break;
        case "cluster":
          if (clusterId === entry.cluster.id) {
            const onSubject = navPathUnderSubject(pathname, entry.subjectHref);
            if (onSubject) {
              const onThisTopic = clusterPathMatches(entry.cluster, pathname);
              const aliasTopic =
                !onThisTopic && navPathsEqual(pathname, entry.subjectHref)
                  ? aliasTopicForCluster(entry.cluster)
                  : undefined;
              const topicHref = onThisTopic
                ? navPathsEqual(pathname, entry.cluster.href)
                  ? entry.cluster.href
                  : (deepestActiveTopicForPath(entry.cluster, pathname)?.href ??
                    entry.cluster.href)
                : (aliasTopic?.href ?? null);
              return {
                topicHref,
                subjectHref: entry.subjectHref,
                clusterKey: clusterKey(entry.subjectHref, entry.cluster.id),
                sectionKey: null,
              };
            }
          }
          if (navPathsEqual(pathname, entry.subjectHref)) {
            hubSubjectHref = entry.subjectHref;
          } else {
            const activeTopic =
              deepestActiveTopicForPath(entry.cluster, pathname) ??
              activeTopicForPath(entry.cluster, pathname);
            if (activeTopic) {
              const catalogClusterKey = clusterKey(
                entry.subjectHref,
                entry.cluster.id,
              );
              return {
                topicHref: topicHrefForNavLocation(
                  pathname,
                  hash,
                  entry.cluster,
                  activeTopic,
                  activeTopic.href,
                ),
                subjectHref: entry.subjectHref,
                clusterKey: foldClusterKeyOnTopicPage(
                  logicalPath,
                  clusterId,
                  activeTopic,
                  catalogClusterKey,
                ),
                sectionKey: null,
              };
            }
            if (clusterPathMatches(entry.cluster, pathname)) {
              return {
                topicHref: omitTopicPinOnClusterHubIndex(
                  entry.cluster,
                  pathname,
                )
                  ? null
                  : entry.cluster.href,
                subjectHref: entry.subjectHref,
                clusterKey: clusterKey(entry.subjectHref, entry.cluster.id),
                sectionKey: null,
              };
            }
          }
          break;
        case "subject":
          if (navPathsEqual(pathname, entry.subject.href)) {
            const navSection = entry.subject.sections?.find(
              (section) =>
                isNavSectionCollapsible(section) && section.id === clusterId,
            );
            if (navSection) {
              return {
                topicHref: null,
                subjectHref: entry.subject.href,
                clusterKey: null,
                sectionKey: sectionKey(entry.subject.href, navSection.id),
              };
            }
            const clusterHit = findNavClusterInSubject(
              entry.subject,
              clusterId,
            );
            const cluster = clusterHit?.cluster;
            const aliasTopic = cluster
              ? aliasTopicForCluster(cluster)
              : undefined;
            const catalogClusterId =
              clusterHit?.parent?.id ?? cluster?.id ?? clusterId;
            const parentSection = catalogClusterId
              ? collapsibleSectionForCluster(entry.subject, catalogClusterId)
              : undefined;
            if (cluster) {
              return {
                topicHref:
                  clusterHit?.parent || !aliasTopic ? null : aliasTopic.href,
                subjectHref: entry.subject.href,
                clusterKey: clusterKey(entry.subject.href, cluster.id),
                sectionKey: parentSection
                  ? sectionKey(entry.subject.href, parentSection.id)
                  : null,
              };
            }
            const conceptHit =
              clusterForConceptOnPathInSubject(
                entry.subject,
                clusterId,
                pathname,
              ) ??
              (navPathsEqual(pathname, entry.subject.href)
                ? clusterForConceptInSubject(entry.subject, clusterId)
                : undefined);
            if (conceptHit) {
              const parentSectionForConcept = collapsibleSectionForCluster(
                entry.subject,
                conceptHit.cluster.id,
              );
              const catalogClusterKey = clusterKey(
                entry.subject.href,
                conceptHit.cluster.id,
              );
              const onSubjectHub = navPathsEqual(pathname, entry.subject.href);
              return {
                topicHref: onSubjectHub
                  ? entry.subject.href
                  : conceptHit.topic.href,
                subjectHref: entry.subject.href,
                clusterKey: foldClusterKeyOnTopicPage(
                  logicalPath,
                  clusterId,
                  conceptHit.topic,
                  catalogClusterKey,
                  entry.subject,
                ),
                sectionKey: parentSectionForConcept
                  ? sectionKey(entry.subject.href, parentSectionForConcept.id)
                  : null,
              };
            }
            return {
              topicHref: null,
              subjectHref: entry.subject.href,
              clusterKey: null,
              sectionKey: null,
            };
          }
          for (const cluster of navSubjectClusters(entry.subject)) {
            const activeTopic =
              deepestActiveTopicForPath(cluster, pathname) ??
              activeTopicForPath(cluster, pathname);
            if (activeTopic) {
              const parentSection = collapsibleSectionForCluster(
                entry.subject,
                cluster.id,
              );
              const catalogClusterKey = clusterKey(
                entry.subject.href,
                cluster.id,
              );
              return {
                topicHref: topicHrefForNavLocation(
                  pathname,
                  hash,
                  cluster,
                  activeTopic,
                  activeTopic.href,
                ),
                subjectHref: entry.subject.href,
                clusterKey: foldClusterKeyOnTopicPage(
                  logicalPath,
                  clusterId,
                  activeTopic,
                  catalogClusterKey,
                  entry.subject,
                ),
                sectionKey: parentSection
                  ? sectionKey(entry.subject.href, parentSection.id)
                  : null,
              };
            }
          }
          break;
        default: {
          const _never: never = entry;
          return _never;
        }
      }
    }
  }
  if (hubSubjectHref) {
    return {
      topicHref: null,
      subjectHref: hubSubjectHref,
      clusterKey: null,
      sectionKey: null,
    };
  }
  const fromCatalog = locationFromCatalogTopic(
    groups,
    pathname,
    hash,
    logicalPath,
  );
  if (fromCatalog) {
    return fromCatalog;
  }
  const fromSubjectConcept = locationFromSubjectHubConceptShorthand(
    groups,
    pathname,
    logicalPath,
  );
  if (fromSubjectConcept) {
    return fromSubjectConcept;
  }
  return {
    topicHref: null,
    subjectHref: null,
    clusterKey: null,
    sectionKey: null,
  };
}

function collapsibleSectionForCluster(subject: NavSubject, clusterId: string) {
  return subject.sections?.find(
    (section) =>
      isNavSectionCollapsible(section) &&
      section.clusters.some((cluster) => cluster.id === clusterId),
  );
}
