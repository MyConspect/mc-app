import {
  getCluster,
  getSubject,
  getTopic,
  getTrack,
  isTrackId,
  multiTopicClusterIndexTopic,
  subjectHref,
  subjectGroupedOnTrackHub,
  topicHref,
  isCollapsedGroupedTopic,
  topicFromConspectSegments,
  trackHref,
  type Topic,
} from "@/lib/catalog";
import { catalogBlurb } from "@/lib/i18n/catalog";
import { withLocale } from "@/lib/i18n/paths";
import {
  isTypesHubSectionSlug,
  typesHubSectionGroup,
  TYPES_HUB_SLUG,
} from "@/lib/catalog/typesHub";
import {
  isUtilityTypesHubSectionSlug,
  UTILITY_TYPES_HUB_SLUG,
} from "@/lib/catalog/utilityTypesHub";
import {
  INSTRUCTIONS_HREF,
  navBreadcrumbHomeHref,
  navGroupCrumbHref,
  navSubjectCrumbHref,
  type Crumb,
  type NavCluster,
  type NavGroup,
  type NavRootSection,
  type NavSubject,
  type NavTopic,
} from "@/lib/nav";
import { navGroupsForPath } from "@/lib/nav/sections";
import { findNavClusterInSubject } from "@/lib/nav/findNavCluster";
import { navSubjectClusters } from "@/lib/nav/subjectClusters";
import { navTopicTrailAtPath } from "@/lib/nav/topicTree";
import { parseHandbookHashFragment } from "@/lib/nav/handbookHash";
import { areRedundantNavTitles, hashIdFrom } from "@/lib/nav/navUtils";
import {
  conceptGroupDisplayLabel,
  conceptGroupSectionDomId,
  isConceptGroupSectionId,
} from "@/lib/nav/conceptGroupSection";
import { splitTopicAndConceptPath } from "@/lib/nav/conceptPath";
import {
  homeHref,
  localeFromPathname,
  stripLocalePrefix,
} from "@/lib/i18n/paths";
import {
  isSectionHomePathname,
  peelSectionPrefix,
} from "@/lib/i18n/sectionPaths";
import { isActiveHref, isActiveTrack } from "./active";
import {
  clusterForConceptInSubject,
  clusterForConceptOnPathInSubject,
  clusterNavTopicRoots,
  conceptById,
  navMultiTopicClusterIndexOnPath,
  omitTopicCrumbForSubjectAlias,
  subjectHubClusterCrumbs,
} from "./shared";
import { clusterTrailCrumbHrefs, crumbHrefForPathname } from "./href";
import { findNavTopicBySlug, findNavTopicOnPath } from "./navTopicLookup";

function catalogTopicFromPathname(pathname: string): Topic | undefined {
  const { path } = stripLocalePrefix(pathname);
  const { rest: logicalPath } = peelSectionPrefix(path);
  const segments = logicalPath.slice(1).split("/").filter(Boolean);
  const trackSlug = segments[0];
  if (!trackSlug || !isTrackId(trackSlug) || segments.length < 2) {
    return undefined;
  }
  return topicFromConspectSegments(trackSlug, segments.slice(1));
}

function catalogGroupedTopicCrumbs(
  home: Crumb,
  group: NavGroup,
  subject: NavSubject,
  topic: Topic,
  pathname: string,
  hashId: string,
  locale: ReturnType<typeof localeFromPathname>,
  navGroups: readonly NavGroup[],
): readonly Crumb[] | undefined {
  if (topic.grouping?.subject !== subject.slug) {
    return undefined;
  }
  const catalogSubject = getSubject(group.id, subject.slug);
  if (!catalogSubject) {
    return undefined;
  }
  const trail = catalogTopicTrailCrumbs(
    group,
    catalogSubject,
    topic,
    pathname,
    locale,
  );
  const navTopic =
    findNavTopicBySlug(navGroups, topic.slug) ??
    findNavTopicOnPath(navGroups, pathname) ??
    navSubjectClusters(subject)
      .flatMap((cluster) => clusterNavTopicRoots(cluster))
      .find((item) => item.slug === topic.slug);
  if (navTopic) {
    const crumbs = withConcept(home, trail, navTopic, hashId, pathname, {
      subject,
    });
    if (
      isConceptGroupSectionId(hashId) &&
      !crumbs.some((item) => item.href?.includes(`#${hashId}`))
    ) {
      const clusterHit = findNavClusterInSubject(subject, hashId);
      if (clusterHit) {
        const topicPath = crumbHrefForPathname(
          withLocale(locale, topicHref(topic)),
          pathname,
        );
        return [
          ...crumbs,
          {
            label: clusterHit.cluster.title,
            href: `${topicPath}#${hashId}`,
          },
        ];
      }
    }
    return crumbs;
  }
  return [...[home], ...trail];
}

function catalogTopicTrailCrumbs(
  group: NavGroup,
  subject: NonNullable<ReturnType<typeof getSubject>>,
  topic: Topic,
  pathname: string,
  locale: ReturnType<typeof localeFromPathname>,
): readonly Crumb[] {
  const cluster = topic.grouping
    ? getCluster(subject, topic.grouping.cluster)
    : undefined;
  const omitSubjectCrumb =
    subjectGroupedOnTrackHub(group.id, subject.slug) ||
    areRedundantNavTitles(group.title, subject.title);
  const trail: Crumb[] = [
    {
      label: catalogBlurb(locale, group.title),
      href: navGroupCrumbHref(group, pathname),
    },
  ];
  if (!omitSubjectCrumb) {
    trail.push({
      label: catalogBlurb(locale, subject.title),
      href: navSubjectCrumbHref(
        group,
        {
          slug: subject.slug,
          href: withLocale(locale, subjectHref(subject)),
        },
        pathname,
      ),
    });
  }
  if (isCollapsedGroupedTopic(topic)) {
    return trail;
  }
  const topicIndexHref = crumbHrefForPathname(
    withLocale(locale, topicHref(topic)),
    pathname,
  );
  const onCatalogTopicPage = isActiveHref(pathname, topicIndexHref);
  const onClusterIndexPage = Boolean(
    cluster &&
    multiTopicClusterIndexTopic(subject, cluster)?.slug === topic.slug &&
    onCatalogTopicPage,
  );
  if (cluster && !subject.flatNav && cluster.title.trim()) {
    const clusterLabel = catalogBlurb(locale, cluster.title);
    const topicLabel = catalogBlurb(locale, topic.title);
    const clusterHref = areRedundantNavTitles(clusterLabel, topicLabel)
      ? topicIndexHref
      : onClusterIndexPage || onCatalogTopicPage
        ? topicIndexHref
        : crumbHrefForPathname(
            withLocale(locale, `${subjectHref(subject)}#${cluster.id}`),
            pathname,
          );
    trail.push({
      label: clusterLabel,
      href: clusterHref,
    });
  }
  if (
    !onClusterIndexPage &&
    (!cluster ||
      !areRedundantNavTitles(
        catalogBlurb(locale, cluster.title),
        catalogBlurb(locale, topic.title),
      ))
  ) {
    trail.push({
      label: catalogBlurb(locale, topic.title),
      href: crumbHrefForPathname(
        withLocale(locale, topicHref(topic)),
        pathname,
      ),
    });
  }
  return trail;
}

export function crumbsForPath(
  groups: readonly NavGroup[],
  pathname: string,
  hash: string,
  labels: { home: string; instructions: string },
  sections?: readonly NavRootSection[],
): readonly Crumb[] {
  const rawHashId = hashIdFrom(hash);
  const { sectionId: hashSectionId, conceptId: hashConceptId } =
    parseHandbookHashFragment(rawHashId);
  let hashId = hashConceptId || rawHashId;
  if (!hashId) {
    const pathSplit = splitTopicAndConceptPath(pathname);
    if (pathSplit && !isConceptGroupSectionId(pathSplit.conceptSegment)) {
      hashId = pathSplit.conceptSegment;
    }
  }
  const locale = localeFromPathname(pathname);
  const { path } = stripLocalePrefix(pathname);
  const home: Crumb = {
    label: labels.home,
    href: sections
      ? navBreadcrumbHomeHref(sections, pathname)
      : homeHref(locale),
  };
  const loopGroups =
    sections === undefined ? groups : navGroupsForPath(sections, pathname);

  if (path === "/" || isSectionHomePathname(pathname)) {
    return [{ label: labels.home }];
  }
  if (path === INSTRUCTIONS_HREF) {
    return [home, { label: labels.instructions }];
  }

  for (const group of loopGroups) {
    if (!isActiveTrack(pathname, group.href)) {
      continue;
    }

    if (
      group.leafTopic &&
      (isActiveHref(pathname, group.href) ||
        isActiveHref(pathname, group.leafTopic.href))
    ) {
      return withConcept(
        home,
        [{ label: group.title, href: navGroupCrumbHref(group, pathname) }],
        group.leafTopic,
        hashId,
        pathname,
      );
    }

    if (isActiveHref(pathname, group.href)) {
      if (group.hubTopic) {
        return withConcept(
          home,
          [{ label: group.title, href: navGroupCrumbHref(group, pathname) }],
          group.hubTopic,
          hashId,
          pathname,
        );
      }
      for (const entry of group.entries) {
        switch (entry.kind) {
          case "cluster":
            if (hashId === entry.cluster.id) {
              const clusterCrumbs = clusterTrailCrumbHrefs(
                entry.cluster,
                undefined,
                pathname,
                locale,
              );
              if (clusterCrumbs.length > 0) {
                return [
                  home,
                  {
                    label: group.title,
                    href: navGroupCrumbHref(group, pathname),
                  },
                  ...clusterCrumbs,
                ];
              }
            }
            break;
          case "subject": {
            const cluster = hashId
              ? navSubjectClusters(entry.subject).find(
                  (item) => item.id === hashId,
                )
              : undefined;
            if (cluster && isActiveHref(pathname, entry.subject.href)) {
              const clusterCrumbs = subjectHubClusterCrumbs(
                cluster,
                entry.subject,
                pathname,
              );
              if (clusterCrumbs.length > 0) {
                return [
                  home,
                  {
                    label: group.title,
                    href: navGroupCrumbHref(group, pathname),
                  },
                  {
                    label: entry.subject.title,
                    href: navSubjectCrumbHref(group, entry.subject, pathname),
                  },
                  ...clusterCrumbs,
                ];
              }
            }
            break;
          }
          case "topic":
            break;
          default: {
            const _never: never = entry;
            return _never;
          }
        }
      }
      return [home, { label: group.title }];
    }

    let hubTitle: string | null = null;
    for (const entry of group.entries) {
      switch (entry.kind) {
        case "topic": {
          if (!isActiveHref(pathname, entry.topic.href)) {
            break;
          }
          return withConcept(
            home,
            [
              { label: group.title, href: navGroupCrumbHref(group, pathname) },
              {
                label: entry.topic.title,
                href: crumbHrefForPathname(
                  withLocale(locale, entry.topic.href),
                  pathname,
                ),
              },
            ],
            entry.topic,
            hashId,
            pathname,
          );
        }
        case "subject": {
          if (isActiveHref(pathname, entry.subject.href)) {
            const clusterHit = hashId
              ? findNavClusterInSubject(entry.subject, hashId)
              : undefined;
            if (clusterHit && isConceptGroupSectionId(hashId)) {
              const clusterCrumbs = subjectHubClusterCrumbs(
                clusterHit.cluster,
                entry.subject,
                pathname,
              );
              const parentCrumbs = clusterHit.parent
                ? subjectHubClusterCrumbs(
                    clusterHit.parent,
                    entry.subject,
                    pathname,
                  )
                : [];
              if (clusterCrumbs.length > 0) {
                return [
                  home,
                  {
                    label: group.title,
                    href: navGroupCrumbHref(group, pathname),
                  },
                  {
                    label: entry.subject.title,
                    href: navSubjectCrumbHref(group, entry.subject, pathname),
                  },
                  ...parentCrumbs,
                  ...clusterCrumbs,
                ];
              }
            }
            if (
              clusterHit &&
              !isConceptGroupSectionId(hashId) &&
              clusterHit.cluster.id === hashId
            ) {
              const clusterCrumbs = subjectHubClusterCrumbs(
                clusterHit.cluster,
                entry.subject,
                pathname,
              );
              if (clusterCrumbs.length > 0) {
                return [
                  home,
                  {
                    label: group.title,
                    href: navGroupCrumbHref(group, pathname),
                  },
                  {
                    label: entry.subject.title,
                    href: navSubjectCrumbHref(group, entry.subject, pathname),
                  },
                  ...clusterCrumbs,
                ];
              }
            }
            const conceptTopic =
              clusterForConceptOnPathInSubject(entry.subject, hashId, pathname)
                ?.topic ??
              clusterForConceptInSubject(entry.subject, hashId)?.topic;
            if (conceptTopic) {
              return withConcept(
                home,
                [
                  {
                    label: group.title,
                    href: navGroupCrumbHref(group, pathname),
                  },
                  {
                    label: entry.subject.title,
                    href: navSubjectCrumbHref(group, entry.subject, pathname),
                  },
                ],
                conceptTopic,
                hashId,
                pathname,
                { subject: entry.subject },
              );
            }
            return [
              home,
              { label: group.title, href: navGroupCrumbHref(group, pathname) },
              { label: entry.subject.title },
            ];
          }
          const catalogTopic = catalogTopicFromPathname(pathname);
          if (
            catalogTopic?.grouping?.subject === entry.subject.slug &&
            (!findNavTopicOnPath(loopGroups, pathname) ||
              sections !== undefined)
          ) {
            const catalogCrumbs = catalogGroupedTopicCrumbs(
              home,
              group,
              entry.subject,
              catalogTopic,
              pathname,
              hashId,
              locale,
              loopGroups,
            );
            if (catalogCrumbs) {
              return catalogCrumbs;
            }
          }
          for (const cluster of navSubjectClusters(entry.subject)) {
            for (const root of clusterNavTopicRoots(cluster)) {
              const trail = navTopicTrailAtPath(root, pathname);
              if (!trail?.length) {
                continue;
              }
              const topic = trail[trail.length - 1]!;
              const ancestors = trail.slice(0, -1);
              const typesHub = findTypesHubTopic(entry.subject);
              const typesTrail = typesHubSectionTrail(
                topic,
                typesHub,
                entry.subject,
                group,
                cluster,
                pathname,
                locale,
              );
              if (typesTrail) {
                return withConcept(home, typesTrail, topic, hashId, pathname);
              }
              const utilityHub = findUtilityTypesHubTopic(entry.subject);
              const utilityTrail = utilityTypesHubSectionTrail(
                topic,
                utilityHub,
                entry.subject,
                group,
                cluster,
                pathname,
                locale,
              );
              if (utilityTrail) {
                return withConcept(home, utilityTrail, topic, hashId, pathname);
              }
              const subjectAliasTopic = omitTopicCrumbForSubjectAlias(
                entry.subject,
                cluster,
                topic,
              );
              const clusterIndexOnPath = navMultiTopicClusterIndexOnPath(
                cluster,
                topic,
                pathname,
              );
              return withConcept(
                home,
                [
                  {
                    label: group.title,
                    href: navGroupCrumbHref(group, pathname),
                  },
                  {
                    label: entry.subject.title,
                    href: navSubjectCrumbHref(group, entry.subject, pathname),
                  },
                  ...(subjectAliasTopic
                    ? []
                    : [
                        ...clusterTrailCrumbHrefs(
                          cluster,
                          entry.subject,
                          pathname,
                          locale,
                        ),
                        ...ancestors.map((ancestor) => ({
                          label: ancestor.title,
                          href: crumbHrefForPathname(
                            withLocale(locale, ancestor.href),
                            pathname,
                          ),
                        })),
                        ...(clusterIndexOnPath
                          ? []
                          : [
                              {
                                label: topic.title,
                                href: crumbHrefForPathname(
                                  withLocale(locale, topic.href),
                                  pathname,
                                ),
                              },
                            ]),
                      ]),
                ],
                topic,
                hashId,
                pathname,
                { suppressConceptCrumbs: subjectAliasTopic },
              );
            }
          }
          break;
        }
        case "cluster": {
          if (isActiveHref(pathname, entry.subjectHref)) {
            if (hashId === entry.cluster.id) {
              const clusterCrumbs = clusterTrailCrumbHrefs(
                entry.cluster,
                undefined,
                pathname,
                locale,
              );
              if (clusterCrumbs.length > 0) {
                return [
                  home,
                  { label: group.title, href: entry.subjectHref },
                  ...clusterCrumbs,
                ];
              }
            }
            hubTitle = group.title;
            break;
          }
          for (const root of entry.cluster.topics) {
            const trail = navTopicTrailAtPath(root, pathname);
            if (!trail?.length) {
              continue;
            }
            const topic = trail[trail.length - 1]!;
            const ancestors = trail.slice(0, -1);
            const clusterIndexOnPath = navMultiTopicClusterIndexOnPath(
              entry.cluster,
              topic,
              pathname,
            );
            return withConcept(
              home,
              [
                {
                  label: group.title,
                  href: navGroupCrumbHref(group, pathname),
                },
                ...clusterTrailCrumbHrefs(
                  entry.cluster,
                  undefined,
                  pathname,
                  locale,
                ),
                ...ancestors.map((ancestor) => ({
                  label: ancestor.title,
                  href: crumbHrefForPathname(
                    withLocale(locale, ancestor.href),
                    pathname,
                  ),
                })),
                ...(clusterIndexOnPath
                  ? []
                  : [
                      {
                        label: topic.title,
                        href: crumbHrefForPathname(
                          withLocale(locale, topic.href),
                          pathname,
                        ),
                      },
                    ]),
              ],
              topic,
              hashId,
              pathname,
            );
          }
          break;
        }
        default: {
          const _never: never = entry;
          return _never;
        }
      }
    }
    if (hubTitle) {
      return [home, { label: hubTitle }];
    }
  }

  const { rest: logicalPath } = peelSectionPrefix(path);
  const segments = logicalPath.slice(1).split("/").filter(Boolean);
  const trackSlug = segments[0];
  if (trackSlug && segments.length > 1 && isTrackId(trackSlug)) {
    const topic = topicFromConspectSegments(trackSlug, segments.slice(1));
    const track = getTrack(trackSlug);
    if (topic && track) {
      const trackGroup =
        loopGroups.find((group) => group.id === trackSlug) ??
        groups.find((group) => group.id === trackSlug);
      const trackCrumbHref = trackGroup
        ? navGroupCrumbHref(trackGroup, pathname)
        : withLocale(locale, trackHref(trackSlug));
      const subject =
        topic.grouping && getSubject(trackSlug, topic.grouping.subject);
      const subjectCrumbHref =
        subject && trackGroup
          ? navSubjectCrumbHref(
              trackGroup,
              {
                slug: subject.slug,
                href: withLocale(locale, subjectHref(subject)),
              },
              pathname,
            )
          : subject
            ? withLocale(locale, subjectHref(subject))
            : undefined;
      if (
        subject &&
        areRedundantNavTitles(
          catalogBlurb(locale, subject.title),
          catalogBlurb(locale, topic.title),
        )
      ) {
        return [
          home,
          {
            label: catalogBlurb(locale, track.title),
            href: trackCrumbHref,
          },
          {
            label: catalogBlurb(locale, subject.title),
            href: subjectCrumbHref,
          },
        ];
      }
      if (subject && trackGroup) {
        const trail = catalogTopicTrailCrumbs(
          trackGroup,
          subject,
          topic,
          pathname,
          locale,
        );
        const navTopic =
          findNavTopicBySlug(loopGroups, topic.slug) ??
          findNavTopicBySlug(groups, topic.slug) ??
          findNavTopicOnPath(loopGroups, pathname) ??
          findNavTopicOnPath(groups, pathname);
        if (navTopic) {
          return withConcept(home, trail, navTopic, hashId, pathname);
        }
        return [...[home], ...trail];
      }
      return [
        home,
        {
          label: catalogBlurb(locale, track.title),
          href: trackCrumbHref,
        },
        {
          label: catalogBlurb(locale, topic.title),
          href: withLocale(locale, topicHref(topic)),
        },
      ];
    }
  }

  return [home];
}

function findTypesHubTopic(subject: NavSubject): NavTopic | undefined {
  return findHubTopic(subject, TYPES_HUB_SLUG);
}

function findUtilityTypesHubTopic(subject: NavSubject): NavTopic | undefined {
  return findHubTopic(subject, UTILITY_TYPES_HUB_SLUG);
}

function findHubTopic(
  subject: NavSubject,
  hubSlug: string,
): NavTopic | undefined {
  for (const cluster of navSubjectClusters(subject)) {
    const hub = cluster.topics.find((item) => item.slug === hubSlug);
    if (hub) {
      return hub;
    }
  }
  return undefined;
}

function typesHubSectionTrail(
  topic: NavTopic,
  typesHub: NavTopic | undefined,
  subject: NavSubject,
  group: NavGroup,
  cluster: NavCluster,
  pathname: string,
  locale: ReturnType<typeof localeFromPathname>,
): readonly Crumb[] | undefined {
  if (!typesHub) {
    return undefined;
  }
  const base: Crumb[] = [
    { label: group.title, href: navGroupCrumbHref(group, pathname) },
    {
      label: subject.title,
      href: navSubjectCrumbHref(group, subject, pathname),
    },
    ...clusterTrailCrumbHrefs(cluster, subject, pathname, locale),
    { label: typesHub.title, href: typesHub.href },
  ];
  if (topic.slug === TYPES_HUB_SLUG) {
    return base;
  }
  if (!isTypesHubSectionSlug(topic.slug)) {
    return undefined;
  }
  const section = typesHubSectionGroup(topic.slug);
  return section ? [...base, { label: section }] : base;
}

function utilityTypesHubSectionTrail(
  topic: NavTopic,
  utilityHub: NavTopic | undefined,
  subject: NavSubject,
  group: NavGroup,
  _cluster: NavCluster,
  pathname: string,
  locale: ReturnType<typeof localeFromPathname>,
): readonly Crumb[] | undefined {
  void _cluster;
  if (!utilityHub) {
    return undefined;
  }
  const base: Crumb[] = [
    { label: group.title, href: navGroupCrumbHref(group, pathname) },
    {
      label: subject.title,
      href: navSubjectCrumbHref(group, subject, pathname),
    },
    { label: utilityHub.title, href: utilityHub.href },
  ];
  if (topic.slug === UTILITY_TYPES_HUB_SLUG) {
    return base;
  }
  if (!isUtilityTypesHubSectionSlug(topic.slug)) {
    return undefined;
  }
  return [...base, { label: topic.title, href: topic.href }];
}

function conceptInTopicTree(
  topic: NavTopic,
  hashId: string,
): NavTopic["concepts"][number] | undefined {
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

function resolveConceptForTopic(
  topic: NavTopic,
  hashId: string,
  subject?: NavSubject,
):
  | { readonly concept: NavTopic["concepts"][number]; readonly topic: NavTopic }
  | undefined {
  const onTopic = conceptInTopicTree(topic, hashId);
  if (onTopic) {
    return { concept: onTopic, topic };
  }
  if (!subject) {
    return undefined;
  }
  for (const cluster of navSubjectClusters(subject)) {
    for (const root of clusterNavTopicRoots(cluster)) {
      if (root.slug !== topic.slug) {
        continue;
      }
      const hit = conceptInTopicTree(root, hashId);
      if (hit) {
        return { concept: hit, topic: root };
      }
    }
  }
  const catalogHit = clusterForConceptInSubject(subject, hashId);
  if (catalogHit) {
    const hit = conceptInTopicTree(catalogHit.topic, hashId);
    if (hit) {
      return { concept: hit, topic: catalogHit.topic };
    }
  }
  return undefined;
}

function nestedConceptGroupForTopicConcept(
  subject: NavSubject,
  topicSlug: string,
  hashId: string,
): NavCluster | undefined {
  for (const cluster of navSubjectClusters(subject)) {
    for (const nested of cluster.nestedClusters ?? []) {
      if (!isConceptGroupSectionId(nested.id)) {
        continue;
      }
      if (
        nested.topics.some(
          (row) => row.slug === topicSlug && conceptInTopicTree(row, hashId),
        )
      ) {
        return nested;
      }
    }
  }
  return undefined;
}

function orderedMarkdownGroupLabel(
  topic: NavTopic,
  conceptId: string,
): string | undefined {
  let currentGroup: string | undefined;
  const visit = (row: NavTopic): string | undefined => {
    for (const item of row.concepts) {
      if (item.group?.trim()) {
        currentGroup = item.group.trim();
      }
      if (item.id === conceptId) {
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
  return visit(topic);
}

function markdownGroupCrumb(
  groupLabel: string,
  sectionId: string,
  topicHref: string,
  pathname?: string,
): Crumb {
  const topicPath = pathname
    ? crumbHrefForPathname(topicHref, pathname)
    : topicHref;
  return {
    label: conceptGroupDisplayLabel(groupLabel),
    href: `${topicPath}#${sectionId}`,
  };
}

function withConcept(
  home: Crumb,
  trail: readonly Crumb[],
  topic: NavTopic,
  hashId: string,
  pathname?: string,
  options?: {
    readonly suppressConceptCrumbs?: boolean;
    readonly subject?: NavSubject;
  },
): readonly Crumb[] {
  const crumbs = [home, ...trail];
  const resolved = resolveConceptForTopic(topic, hashId, options?.subject);
  const concept = resolved?.concept;
  const topicForConcept = resolved?.topic ?? topic;

  if (
    !concept &&
    isConceptGroupSectionId(hashId) &&
    !options?.suppressConceptCrumbs
  ) {
    const groupLabel = topicForConcept.concepts.find(
      (item) => item.group && conceptGroupSectionDomId(item.group) === hashId,
    )?.group;
    const clusterHit = options?.subject
      ? findNavClusterInSubject(options.subject, hashId)
      : undefined;
    const label = groupLabel ?? clusterHit?.cluster.title;
    if (label) {
      return [
        ...crumbs,
        markdownGroupCrumb(label, hashId, topicForConcept.href, pathname),
      ];
    }
  }

  if (concept && !options?.suppressConceptCrumbs) {
    const tail: Crumb[] = [];
    let groupLabel = concept.group?.trim();
    let sectionId = groupLabel
      ? conceptGroupSectionDomId(groupLabel)
      : undefined;
    if (!groupLabel && options?.subject) {
      const nestedGroup = nestedConceptGroupForTopicConcept(
        options.subject,
        topic.slug,
        hashId,
      );
      if (nestedGroup) {
        groupLabel = nestedGroup.title;
        sectionId = nestedGroup.id;
      }
    }
    if (!groupLabel) {
      const ordered = orderedMarkdownGroupLabel(topicForConcept, concept.id);
      if (ordered) {
        groupLabel = ordered;
        sectionId = conceptGroupSectionDomId(ordered);
      }
    }
    if (groupLabel && sectionId) {
      tail.push(
        markdownGroupCrumb(
          groupLabel,
          sectionId,
          topicForConcept.href,
          pathname,
        ),
      );
    }
    tail.push({ label: concept.title });
    return [...crumbs, ...tail];
  }

  if (!hashId) {
    return crumbs;
  }
  return crumbs;
}
