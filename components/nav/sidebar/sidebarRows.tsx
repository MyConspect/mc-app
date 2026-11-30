"use client";

import { memo, type ReactElement } from "react";
import Link from "next/link";
import { SidebarHighlightedText } from "@/components/search";
import type { TrackId } from "@/lib/catalog";
import {
  CHROME,
  conceptBodySnippet,
  conceptHref,
  conceptMatchesQuery,
  type NavCluster,
  type NavConcept,
  type NavGroup,
  type NavSection,
  type NavRootSectionId,
  type NavSubject,
  type NavTopic,
  type SearchMode,
  splitHref,
} from "@/lib/nav";
import {
  areRedundantNavTitles,
  filterInterviewConcepts,
  isRedundantSubjectTopicNavRow,
  isRedundantTopicConceptTitle,
  navTopicWithLiveConcepts,
  sameTitle,
  shouldOpenInterviewTopicFold,
  shouldShowInterviewTopicSidebarConcepts,
  shouldShowTopicConceptFold,
} from "@/lib/nav/navUtils";
import { useTopicNavConcepts } from "@/components/topic/context/TopicNavConceptsContext";
import { navTopicTreeContainsHref } from "@/lib/nav/topicTree";
import { BookmarkStar } from "../ui/BookmarkButton";
import { navFoldInstant } from "../hooks/useMdUp";
import { useNavRowSnapshot } from "../hooks/useNavRowSnapshot";
import {
  clusterChevronDisplayOpen,
  clusterFoldDrillHighlighted,
  clusterNavFoldExpanded,
  clusterNavFoldOpen,
} from "../policy/clusterFoldPolicy";
import { navFoldExpandFromPath } from "../policy/sidebarRowPolicy";
import { NavChevron, NavFold } from "../ui/NavFold";
import { NavGuide } from "../ui/NavGuide";
import { navigateHandbook, queueHandbookNavigate } from "../navigateHandbook";
import {
  applySameDocumentHref,
  hashIdFrom,
  replacePathHash,
  setHashOnPath,
} from "../utils/hash";
import { navigateHandbookConcept } from "../utils/navigateHandbookConcept";
import { pinNavElement, pinNavForHref } from "../utils/sidebarPin";
import { localeFromPathname } from "@/lib/i18n/paths";
import {
  subjectCautionLabel,
  subjectCautionTooltip,
} from "@/lib/nav/subjectCaution";
import {
  closedSectionKey,
  clusterKey,
  isNavSectionCollapsible,
  isNavSectionOpen,
  sectionKey,
  hrefPathMatchesHighlight,
  isActiveHref,
  isConceptLinkActive,
  navTopicRowIsLeafAtPath,
  closedSubjectKey,
  isOnSubjectPath,
  isSubjectForceClosed,
  topicIsMobileNavLeaf,
} from "../utils/location";
import {
  clusterHasActiveConcept,
  clusterHasActiveConceptOnPath,
} from "../utils/location/shared";
import {
  conceptGroupDisplayLabel,
  conceptGroupSectionDomId,
  isConceptGroupSectionId,
  sidebarGroupRepeatsTopicLabel,
} from "@/lib/nav/conceptGroupSection";
import { NavCautionBadge } from "../ui/NavCautionBadge";
import {
  NAV_CLUSTER_DEEPER_INDENT,
  NAV_MULTI_TOPIC_CHILD_LIST_CLASS,
  NAV_NEST_STEP_2,
  NAV_NEST_STEP_3,
  NAV_SUBJECT_CHILD_INDENT,
  SECTION_TOPIC_INDENT,
  clusterChildTopicNestIndent,
  clusterHasMultiTopicChildren,
  clusterRowNestIndent,
  conceptIndentBelowGroupHeader,
  flatConceptListIndent,
  navConceptTreeIndents,
  NAV_CONCEPT_UNDER_FOLD_INDENT,
  NAV_FOLD_CHILD_INDENT,
} from "../constants/sidebarLayout";
import { withHandbookSection } from "@/lib/i18n/sectionPaths";
import {
  clusterNavigateHref,
  navSubjectNavigateHref,
} from "@/lib/nav/sections";
import {
  isTitleTwinDedicatedCluster,
  shouldNavigateToTitleTwinCluster,
  clusterHubIndexTopic as navClusterHubIndexTopic,
  multiTopicClusterDrillHref,
  titleTwinClusterTargetPath,
} from "@/lib/nav/titleTwinClusterNavigate";
import {
  navTopicStubForTitleTwinChild,
  titleTwinChildLinksForCluster,
} from "@/lib/nav/titleTwinSidebarChildren";
import { subjectClustersForTitleTwinRollup } from "@/lib/catalog/titleTwinClusterRollup";
import {
  conspectClusterExpandsInSidebar,
  conspectClusterLeavesInSidebar,
  conspectSingleTopicClusterExpandsInSidebar,
  conspectSubjectHubSectionWithConcepts,
  navSidebarSchema,
} from "@/lib/nav/conspectSidebar";
import { resolveConceptId, resolveNavConceptId } from "@/lib/nav/conceptHash";
import {
  conceptIdFromPathname,
  isConceptLeafPathname,
} from "@/lib/nav/conceptPath";
import { isPathConceptOnTopic } from "@/lib/nav/pathConceptOnTopic";
import {
  closeNavSoon,
  navAncestorPathHighlightForTrack,
  navClusterSubjectHubMobileHighlight,
  navConceptGroupRowHighlight,
  navPathHighlightedForTrack,
  navTopicRowFocusedHighlight,
  navTrackSubjectPathHighlightForTrack,
  navPathPinnedForTrack,
  NAV_ROW_GAP,
  navRowHorizontalPad,
  rowClass,
  rowClassNested,
  useScopedSidebarFold,
  useSidebarActive,
  useSidebarBookmarks,
  useSidebarChrome,
  useSidebarFoldScope,
  useSidebarHighlight,
} from "../context/sidebarContext";
import { useHandbookMobileNavOpen } from "../context/handbookMobileNavContext";

function openTopicHrefMatches(
  openTopicHref: string | null,
  topicHref: string,
): boolean {
  if (!openTopicHref) {
    return false;
  }
  return openTopicHref === topicHref || isActiveHref(openTopicHref, topicHref);
}

function navConceptListHasActiveId(
  concepts: readonly NavConcept[],
  activeConceptId: string,
): boolean {
  if (!activeConceptId) {
    return false;
  }
  if (concepts.some((concept) => concept.id === activeConceptId)) {
    return true;
  }
  const resolved = resolveNavConceptId(activeConceptId, concepts);
  return (
    resolved.length > 0 && concepts.some((concept) => concept.id === resolved)
  );
}

function topicHasActiveSectionOrConcept(
  concepts: readonly NavConcept[],
  activeConceptId: string,
): boolean {
  if (!activeConceptId) {
    return false;
  }
  if (isConceptGroupSectionId(activeConceptId)) {
    return concepts.some((concept) => {
      const group = concept.group;
      if (!group) {
        return false;
      }
      return conceptGroupSectionDomId(group) === activeConceptId;
    });
  }
  return navConceptListHasActiveId(concepts, activeConceptId);
}

function topicGroupFoldOpen(
  topicHref: string,
  concepts: readonly NavConcept[],
  openClusterKey: string | null,
  sectionId: NavRootSectionId,
): boolean {
  if (!openClusterKey) {
    return false;
  }
  const topicPath =
    splitHref(
      withHandbookSection(topicHref.split("#")[0] ?? topicHref, sectionId),
    ).pathname || topicHref;
  const labels = new Set<string>();
  for (const concept of concepts) {
    if (concept.group) {
      labels.add(concept.group);
    }
  }
  for (const label of labels) {
    const sectionId = conceptGroupSectionDomId(label);
    if (openClusterKey === clusterKey(topicPath, sectionId)) {
      return true;
    }
  }
  return false;
}
import {
  clusterRowToggleOpen,
  offHubClusterFoldCollapse,
  subjectHubClusterFoldClick,
  topicConceptFoldClick,
  clusterRowOnCatalogTopicPage,
  persistedClusterFoldOpen,
  sidebarClusterFoldHashOnClick,
  topicPageClusterFoldClick,
  topicPageClusterFoldExpanded,
  topicPageConceptGroupClick,
} from "@/lib/nav/sidebarClusterFoldToggle";

function applySidebarClusterFoldHash(
  pathname: string,
  replaceHashWith: string | null,
): void {
  if (replaceHashWith === null) {
    return;
  }
  replacePathHash(pathname, replaceHashWith);
}

function applyConceptGroupFoldHash(
  pathname: string,
  click: ReturnType<typeof topicPageClusterFoldClick>,
  _hasSidebarChildren: boolean,
  hubDrillOnly: boolean,
  _sectionHashInMain: boolean,
): void {
  if (hubDrillOnly) {
    applySidebarClusterFoldHash(
      pathname,
      click.closing ? click.replaceHashWith : null,
    );
    return;
  }
  applySidebarClusterFoldHash(pathname, click.replaceHashWith);
}

function clusterSidebarTopicHref(cluster: NavCluster): string | null {
  if (!conspectClusterExpandsInSidebar(cluster)) {
    return null;
  }
  const onlyTopic = cluster.topics.length === 1 ? cluster.topics[0] : null;
  if (onlyTopic) {
    return onlyTopic.href;
  }
  if (
    (cluster.nestedClusters?.length ?? 0) > 0 &&
    cluster.topics.length === 0
  ) {
    return cluster.href;
  }
  return null;
}

function navigateMultiTopicClusterFromHub(
  trackId: TrackId,
  searching: boolean,
  patchFold: ReturnType<typeof useScopedSidebarFold>["patchFold"],
  subjectPath: string,
  foldKey: string,
  cluster: NavCluster,
  navCommittedPath: string,
  goToPath: (pathname: string) => void,
  onNavigate: (() => void) | undefined,
): boolean {
  if (
    !clusterHasMultiTopicChildren(cluster) ||
    isTitleTwinDedicatedCluster(cluster)
  ) {
    return false;
  }
  const drillHref = multiTopicClusterDrillHref(cluster);
  if (isActiveHref(navCommittedPath, drillHref)) {
    return false;
  }
  if (!searching) {
    patchFold(trackId, {
      subjectHref: subjectPath,
      clusterKey: foldKey,
      topicHref: null,
    });
  }
  navigateHandbook(drillHref, navCommittedPath, goToPath);
  closeNavSoon(
    onNavigate,
    conspectClusterExpandsInSidebar(cluster) ||
      (cluster.nestedClusters?.length ?? 0) > 0,
  );
  return true;
}

function openClusterNavigateInSidebar(
  event: { preventDefault: () => void },
  trackId: TrackId,
  searching: boolean,
  patchFold: ReturnType<typeof useScopedSidebarFold>["patchFold"],
  cluster: NavCluster,
  foldKey: string,
  navigateHref: string,
  pathname: string,
  goToPath: (pathname: string) => void,
  onNavigate: (() => void) | undefined,
): void {
  event.preventDefault();
  const drillHref =
    cluster.topics.length > 1 && !isTitleTwinDedicatedCluster(cluster)
      ? multiTopicClusterDrillHref(cluster)
      : navigateHref;
  if (!searching) {
    patchFold(trackId, {
      clusterKey: foldKey,
      topicHref: null,
    });
  }
  navigateHandbook(drillHref, pathname, goToPath);
  closeNavSoon(
    onNavigate,
    cluster.topics.length > 0 || (cluster.nestedClusters?.length ?? 0) > 0,
  );
}

function conceptGroupClusterKey(
  cluster: NavCluster,
  subjectPath: string,
  sectionId: NavRootSectionId,
  trackId: TrackId,
): string {
  const navigateHref = clusterNavigateHref(
    cluster,
    sectionId,
    subjectPath,
    trackId,
  );
  const topicPath = splitHref(navigateHref).pathname || subjectPath;
  return isConceptGroupSectionId(cluster.id)
    ? clusterKey(topicPath, cluster.id)
    : clusterKey(subjectPath, cluster.id);
}

function clusterHashMatchesRow(
  clusterId: string,
  activeConceptId: string,
): boolean {
  return activeConceptId.length > 0 && activeConceptId === clusterId;
}

/** Markdown `##` groups share the topic URL — pathname match alone must not pin the row. */
function clusterTopicPathPinsRow(
  cluster: NavCluster,
  topicMatchesPath: boolean,
  onHub: boolean,
  hubSingleTopic: boolean,
  onHubIndex: boolean,
): boolean {
  if (isConceptGroupSectionId(cluster.id)) {
    return false;
  }
  return topicMatchesPath && !(onHub && hubSingleTopic && onHubIndex);
}

function nestedClusterFoldMatches(
  cluster: NavCluster,
  subjectPath: string,
  sectionId: NavRootSectionId,
  trackId: TrackId,
  openClusterKey: string | null,
  activeConceptId: string,
  onHub: boolean,
  highlightPathname: string,
): boolean {
  return (cluster.nestedClusters ?? []).some((nested) => {
    const nestedKey = conceptGroupClusterKey(
      nested,
      subjectPath,
      sectionId,
      trackId,
    );
    if (openClusterKey === nestedKey) {
      return true;
    }
    if (
      onHub &&
      isConceptGroupSectionId(nested.id) &&
      activeConceptId === nested.id
    ) {
      return true;
    }
    return (
      activeConceptId.length > 0 &&
      clusterHasActiveConceptOnPath(nested, activeConceptId, highlightPathname)
    );
  });
}

function RowTitle({
  text,
  query,
}: {
  text: string;
  query: string;
  /** @deprecated Fold chevron only; no row marker. */
  marker?: boolean;
  open?: boolean;
}) {
  return (
    <SidebarHighlightedText
      text={conceptGroupDisplayLabel(text)}
      query={query}
      className="min-w-0 flex-1 leading-snug"
    />
  );
}

function visibleConcepts(topic: NavTopic, query: string, mode: SearchMode) {
  const needle = query.trim().toLowerCase();
  const matched =
    needle.length === 0
      ? topic.concepts
      : topic.concepts.filter((concept) =>
          conceptMatchesQuery(concept, needle, mode),
        );
  if (matched.length > 1) {
    return matched;
  }
  const only = matched.length === 1 ? matched[0] : undefined;
  if (only && isRedundantTopicConceptTitle(topic.title, only.title)) {
    if (
      mode === "notes" &&
      needle.length > 0 &&
      conceptBodySnippet(only, query, mode)
    ) {
      return matched;
    }
    return [];
  }
  return matched;
}

function conceptRowClass(
  active: boolean,
  indentClass: string,
  rowGapClass: string,
): string {
  const pad = navRowHorizontalPad(indentClass);
  /** Match `rowClassNested` type size — not top-level `rowClass` (`text-base`). */
  const shared = `flex min-h-9 w-full flex-col justify-center touch-manipulation cursor-pointer rounded-md ${pad} py-1.5 text-left text-[15px] font-medium max-md:min-h-10 ring-1 ring-inset transition-[color,background-color,box-shadow] duration-150 ease-out motion-reduce:transition-none`;
  const highlight = active
    ? `${shared} text-zinc-900 bg-yellow-50 ring-yellow-200 dark:bg-yellow-950 dark:text-zinc-50 dark:ring-yellow-800`
    : `${shared} text-zinc-600 bg-transparent ring-transparent hover:bg-yellow-50/70 dark:text-zinc-400 dark:hover:bg-yellow-950/40`;
  return `${highlight}${rowGapClass ? ` ${rowGapClass}` : ""}`;
}

export const ConceptLink = memo(function ConceptLink({
  topicHref,
  concept,
  isFirstConcept,
  conceptActive,
  onPath = false,
  indentClass = NAV_NEST_STEP_3,
  rowGapClass = "",
}: {
  topicHref: string;
  concept: NavConcept;
  isFirstConcept: boolean;
  conceptActive: boolean;
  onPath?: boolean;
  indentClass?: string;
  rowGapClass?: string;
}) {
  const { query, mode, pathname, committedPathname, onNavigate, goToPath } =
    useSidebarChrome();
  const { isBookmarked } = useSidebarBookmarks();
  const snippet = conceptBodySnippet(concept, query, mode);
  const bookmarked = isBookmarked(topicHref, concept.id);
  return (
    <a
      href={conceptHref(
        topicHref,
        concept.id,
        concept.group != null && concept.group.trim()
          ? conceptGroupSectionDomId(concept.group)
          : "",
      )}
      data-concept-id={concept.id}
      data-nav-path={onPath ? "true" : undefined}
      data-search-hit={isFirstConcept ? "true" : undefined}
      data-search-in={snippet ? "notes" : undefined}
      onClick={(event) => {
        event.preventDefault();
        navigateHandbookConcept({
          topicHref,
          conceptId: concept.id,
          sectionId:
            concept.group != null && concept.group.trim()
              ? conceptGroupSectionDomId(concept.group)
              : undefined,
          committedPathname: committedPathname || pathname,
          goToPath,
          onNavigate,
          scroll: false,
        });
      }}
      className={conceptRowClass(conceptActive, indentClass, rowGapClass)}
    >
      <span className="flex items-center justify-between gap-2">
        <span className="min-w-0 leading-snug">
          <SidebarHighlightedText
            text={conceptGroupDisplayLabel(concept.title)}
            query={query}
          />
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {snippet ? (
            <span className="text-[10px] font-medium tracking-wide text-zinc-400 uppercase dark:text-zinc-500">
              {CHROME.inNotes}
            </span>
          ) : null}
          {bookmarked ? <BookmarkStar /> : null}
        </span>
      </span>
      {snippet ? (
        <span className="mt-0.5 block text-xs font-normal leading-snug text-zinc-500 dark:text-zinc-400">
          <SidebarHighlightedText text={snippet} query={query} />
        </span>
      ) : null}
    </a>
  );
});

const DATABASE_NOSQL_CORE_SLUG = "database-nosql-core";

function isRedundantNosqlIntroGroup(
  topic: NavTopic,
  groupLabel: string,
): boolean {
  return (
    topic.slug === DATABASE_NOSQL_CORE_SLUG &&
    /^nosql\s+foundations$/i.test(groupLabel.trim())
  );
}

function conceptsBySidebarGroup(
  topic: NavTopic,
  concepts: readonly NavConcept[],
  ancestorTitle?: string,
): {
  readonly ungrouped: readonly NavConcept[];
  readonly groups: readonly {
    readonly label: string;
    readonly concepts: readonly NavConcept[];
  }[];
} {
  const ungrouped: NavConcept[] = [];
  const order: string[] = [];
  const byLabel = new Map<string, NavConcept[]>();

  for (const concept of concepts) {
    const rawGroup = concept.group?.trim();
    if (rawGroup != null && isRedundantNosqlIntroGroup(topic, rawGroup)) {
      ungrouped.push(concept);
      continue;
    }
    const useGroup =
      rawGroup != null &&
      rawGroup.length > 0 &&
      !sidebarGroupRepeatsTopicLabel(rawGroup, topic.title) &&
      !(
        ancestorTitle != null &&
        sidebarGroupRepeatsTopicLabel(rawGroup, ancestorTitle)
      ) &&
      !sameTitle(rawGroup, concept.title);
    if (!useGroup) {
      ungrouped.push(concept);
      continue;
    }
    if (!byLabel.has(rawGroup)) {
      order.push(rawGroup);
      byLabel.set(rawGroup, []);
    }
    byLabel.get(rawGroup)?.push(concept);
  }

  return {
    ungrouped,
    groups: order.map((label) => ({
      label,
      concepts: byLabel.get(label) ?? [],
    })),
  };
}

const ConceptGroupRow = memo(function ConceptGroupRow({
  trackId,
  topic,
  groupLabel,
  concepts,
  indentClass = NAV_NEST_STEP_2,
  conceptIndentClass,
  rowGapClass = "",
}: {
  trackId: TrackId;
  topic: NavTopic;
  groupLabel: string;
  concepts: readonly NavConcept[];
  indentClass?: string;
  conceptIndentClass?: string;
  rowGapClass?: string;
}) {
  const leafIndent =
    conceptIndentClass != null && conceptIndentClass !== indentClass
      ? conceptIndentClass
      : conceptIndentBelowGroupHeader(indentClass);
  /** Step 1 under track rail — match `SubjectRow` surface (`rowClass`), not nested `pl-4` tier. */
  const trackRailStepOne = indentClass === NAV_SUBJECT_CHILD_INDENT;
  const {
    query,
    pathname,
    committedPathname,
    searching,
    first,
    goToPath,
    onNavigate,
  } = useSidebarChrome();
  const { highlightPathname, stackPathPins, routeTrackId } =
    useSidebarHighlight();
  const { fold, patchFold } = useScopedSidebarFold();
  const { activeConceptId } = useSidebarActive();
  const topicPath = topic.href.split("#")[0] ?? topic.href;
  const sectionId = conceptGroupSectionDomId(groupLabel);
  const navigateHref = `${topicPath}#${sectionId}`;
  const key = clusterKey(topicPath, sectionId);
  const { clusterKey: openClusterKey, topicHref: openTopicHref } =
    fold(trackId);
  const pathLeafConceptId =
    !searching && isConceptLeafPathname(highlightPathname)
      ? conceptIdFromPathname(highlightPathname, concepts)
      : "";
  const childActiveConceptId = pathLeafConceptId || activeConceptId;
  const childConceptActive =
    !searching &&
    childActiveConceptId.length > 0 &&
    navConceptListHasActiveId(concepts, childActiveConceptId) &&
    (isActiveHref(highlightPathname, topicPath) ||
      (pathLeafConceptId.length > 0 &&
        isPathConceptOnTopic(
          highlightPathname,
          topic.href,
          pathLeafConceptId,
          concepts,
        )));
  const onTopicCommitted =
    isActiveHref(committedPathname, topicPath) ||
    navTopicTreeContainsHref(topic, committedPathname) ||
    childConceptActive;
  const topicPageActive =
    isActiveHref(highlightPathname, topicPath) ||
    navTopicTreeContainsHref(topic, highlightPathname) ||
    (!searching &&
      isActiveHref(highlightPathname, topicPath) &&
      openTopicHrefMatches(openTopicHref, topic.href)) ||
    childConceptActive;
  const onTopic = onTopicCommitted;
  /** SQL (etc.) topic fold open on subject hub — committed URL still on hub. */
  const hubDrillingTopic =
    !searching &&
    openTopicHrefMatches(openTopicHref, topic.href) &&
    !isActiveHref(committedPathname, topicPath);
  const groupHashActive = onTopic && activeConceptId === sectionId;
  const groupFoldOpen = !searching && openClusterKey === key;
  const groupBodyOpen =
    searching || groupFoldOpen || groupHashActive || childConceptActive;
  const isHitCluster =
    first?.pathname === topicPath && first.hash === `#${sectionId}`;
  const groupOnPath = !searching && (groupHashActive || childConceptActive);
  const groupRowFocused = isHitCluster || groupHashActive;
  const pinPath = navPathPinnedForTrack(
    trackId,
    routeTrackId,
    groupOnPath,
    groupHashActive,
    stackPathPins,
  );
  /** Markdown / Q&A section folds — one row kind for Conspect and Interviews. */
  const sectionNavKind = "concept-group";

  return (
    <li className="contents">
      <Link
        href={navigateHref}
        prefetch={false}
        scroll={false}
        data-nav={sectionNavKind}
        data-nav-id={sectionId}
        data-nav-path={pinPath ? "true" : undefined}
        data-nav-pin={pinPath ? sectionNavKind : undefined}
        onClick={(event) => {
          pinNavForHref(event.currentTarget, pathname, navigateHref);
          if (hubDrillingTopic) {
            event.preventDefault();
            if (!searching) {
              patchFold(trackId, { clusterKey: key, topicHref: topic.href });
            }
            navigateHandbook(navigateHref, committedPathname, goToPath);
            closeNavSoon(onNavigate, true);
            return;
          }
          if (onTopic) {
            event.preventDefault();
            const hashFragment = `#${sectionId}`;
            const sameHash = window.location.hash === hashFragment;
            const click = topicPageConceptGroupClick(
              openClusterKey,
              key,
              hashFragment,
              sameHash,
              groupHashActive,
              groupBodyOpen,
            );
            if (!searching) {
              patchFold(trackId, {
                clusterKey: click.clusterKey,
                topicHref: topic.href,
              });
            }
            applyConceptGroupFoldHash(
              committedPathname,
              click,
              concepts.length > 0,
              false,
              Boolean(topic.hideSidebarConcepts),
            );
            return;
          }
          // Off the topic URL: always open + navigate — stale `clusterKey` must not
          // collapse-only (e.g. Core hub with Data Types expanded → Types).
          event.preventDefault();
          if (!searching) {
            patchFold(trackId, { clusterKey: key, topicHref: topic.href });
          }
          navigateHandbook(navigateHref, committedPathname, goToPath);
          closeNavSoon(onNavigate, concepts.length > 0);
        }}
        data-search-hit={isHitCluster ? "true" : undefined}
        aria-current={groupHashActive ? "location" : undefined}
        aria-expanded={groupBodyOpen}
        className={`${
          trackRailStepOne
            ? rowClass(
                navPathHighlightedForTrack(
                  trackId,
                  routeTrackId,
                  navConceptGroupRowHighlight(
                    groupRowFocused,
                    groupOnPath,
                    stackPathPins,
                  ),
                  false,
                  stackPathPins,
                ),
                pinPath,
              )
            : rowClassNested(
                navPathHighlightedForTrack(
                  trackId,
                  routeTrackId,
                  navConceptGroupRowHighlight(
                    groupRowFocused,
                    groupOnPath,
                    stackPathPins,
                  ),
                  false,
                  stackPathPins,
                ),
                pinPath,
                indentClass,
              )
        } ${rowGapClass}`}
      >
        <RowTitle
          text={conceptGroupDisplayLabel(groupLabel)}
          query={query}
          marker
          open={groupBodyOpen}
        />
        <span className="mt-0.5 shrink-0">
          <NavChevron open={groupBodyOpen} large />
        </span>
      </Link>
      <NavFold
        open={groupBodyOpen}
        instant={navFoldInstant(searching, stackPathPins)}
        unbox
      >
        <ul className="contents">
          <ConceptFlatLinks
            trackId={trackId}
            topic={topic}
            concepts={concepts}
            indentClass={leafIndent}
            ancestorTitle={groupLabel}
          />
        </ul>
      </NavFold>
    </li>
  );
});

function ConceptFlatLinks({
  trackId,
  topic,
  concepts,
  indentClass = NAV_NEST_STEP_3,
  ancestorTitle,
}: {
  trackId: TrackId;
  topic: NavTopic;
  concepts: readonly NavConcept[];
  indentClass?: string;
  ancestorTitle?: string;
}) {
  const { first, searching } = useSidebarChrome();
  const { highlightPathname, stackPathPins, routeTrackId } =
    useSidebarHighlight();
  const { activeConceptId } = useSidebarActive();
  const visible = concepts.filter(
    (concept) =>
      !(
        ancestorTitle != null &&
        areRedundantNavTitles(ancestorTitle, concept.title)
      ),
  );
  return (
    <>
      {visible.map((concept, index) => {
        const conceptActive = isConceptLinkActive(
          highlightPathname,
          topic.href,
          concept.id,
          activeConceptId,
          concepts,
        );
        const isFirstConcept =
          first !== null &&
          isActiveHref(first.pathname, topic.href) &&
          first.hash === `#${concept.id}`;
        const onPath = conceptActive && !searching;
        const pinPath = navPathPinnedForTrack(
          trackId,
          routeTrackId,
          onPath,
          true,
          stackPathPins,
        );
        return (
          <li key={concept.id} className="contents">
            <ConceptLink
              topicHref={topic.href}
              concept={concept}
              isFirstConcept={isFirstConcept}
              conceptActive={conceptActive}
              onPath={pinPath}
              indentClass={indentClass}
              rowGapClass={index === 0 ? NAV_ROW_GAP : "mt-0.5"}
            />
          </li>
        );
      })}
    </>
  );
}

function ConceptItems({
  trackId,
  topic,
  concepts,
  indentClass = NAV_NEST_STEP_3,
  groupIndentClass,
  conceptIndentClass,
  trackRailStepOne = false,
  ancestorTitle,
  tightTopGap = false,
}: {
  trackId: TrackId;
  topic: NavTopic;
  concepts: readonly NavConcept[];
  indentClass?: string;
  groupIndentClass?: string;
  conceptIndentClass?: string;
  /** Leaf track: flat concept list shares step-1 inset (Intro parity). */
  trackRailStepOne?: boolean;
  /** Subject (or track) title already shown on the parent sidebar row. */
  ancestorTitle?: string;
  tightTopGap?: boolean;
}) {
  const groupIndent = groupIndentClass ?? indentClass;
  const leafIndent = conceptIndentClass ?? indentClass;
  const flatListIndent = flatConceptListIndent(
    trackRailStepOne,
    groupIndent,
    leafIndent,
  );
  const { searching } = useSidebarChrome();
  if (searching) {
    return (
      <ConceptFlatLinks
        trackId={trackId}
        topic={topic}
        concepts={concepts}
        indentClass={flatListIndent}
        ancestorTitle={ancestorTitle}
      />
    );
  }

  const { ungrouped, groups } = conceptsBySidebarGroup(
    topic,
    concepts,
    ancestorTitle,
  );
  if (groups.length === 0) {
    return (
      <ConceptFlatLinks
        trackId={trackId}
        topic={topic}
        concepts={concepts}
        indentClass={flatListIndent}
        ancestorTitle={ancestorTitle}
      />
    );
  }

  return (
    <>
      {ungrouped.length > 0 ? (
        <ConceptFlatLinks
          trackId={trackId}
          topic={topic}
          concepts={ungrouped}
          indentClass={groupIndent}
          ancestorTitle={ancestorTitle}
        />
      ) : null}
      {groups
        .filter(
          (group) =>
            !sidebarGroupRepeatsTopicLabel(group.label, topic.title) &&
            !(
              ancestorTitle != null &&
              sidebarGroupRepeatsTopicLabel(group.label, ancestorTitle)
            ),
        )
        .map((group, index) => (
          <ConceptGroupRow
            key={group.label}
            trackId={trackId}
            topic={topic}
            groupLabel={group.label}
            concepts={group.concepts}
            indentClass={groupIndent}
            conceptIndentClass={leafIndent}
            rowGapClass={
              index === 0 && ungrouped.length === 0
                ? tightTopGap
                  ? "mt-0.5"
                  : NAV_ROW_GAP
                : "mt-0.5"
            }
          />
        ))}
    </>
  );
}

function nestedTopicRowProps(
  index: number,
  firstRowGap: string,
): {
  readonly compact: true;
  readonly nestIndentClass: string;
  readonly rowGapClass: string;
} {
  return {
    compact: true,
    nestIndentClass: SECTION_TOPIC_INDENT,
    rowGapClass: index === 0 ? firstRowGap : "mt-0.5",
  };
}

function SectionClusterNav({
  flatNav = false,
  clusterLeafInSidebar = false,
  trackId,
  subjectHref,
  cluster,
  rowGapClass = "",
}: {
  flatNav?: boolean;
  clusterLeafInSidebar?: boolean;
  trackId: TrackId;
  subjectHref: string;
  cluster: NavCluster;
  rowGapClass?: string;
}) {
  if (flatNav && clusterLeafInSidebar) {
    return (
      <ClusterRow
        trackId={trackId}
        subjectHref={subjectHref}
        cluster={cluster}
        leafInSidebar
      />
    );
  }

  if (flatNav) {
    return (
      <>
        {cluster.topics.map((topic, index) => (
          <TopicRow
            key={topic.slug}
            trackId={trackId}
            topic={topic}
            displayTitle={
              cluster.topics.length === 1 ? cluster.title : topic.title
            }
            navId={cluster.topics.length === 1 ? cluster.id : topic.slug}
            clusterHubIndexTopic={navClusterHubIndexTopic(cluster, topic)}
            {...nestedTopicRowProps(index, rowGapClass)}
          />
        ))}
      </>
    );
  }

  return (
    <ClusterRow
      trackId={trackId}
      subjectHref={subjectHref}
      cluster={cluster}
      leafInSidebar={clusterLeafInSidebar}
    />
  );
}

function SectionClusterList({
  flatNav = false,
  clusterLeafInSidebar = false,
  trackId,
  subjectHref,
  clusters,
}: {
  flatNav?: boolean;
  clusterLeafInSidebar?: boolean;
  trackId: TrackId;
  subjectHref: string;
  clusters: readonly NavCluster[];
}) {
  return (
    <>
      {clusters.map((cluster, index) => (
        <SectionClusterNav
          key={cluster.id}
          flatNav={flatNav}
          clusterLeafInSidebar={clusterLeafInSidebar}
          trackId={trackId}
          subjectHref={subjectHref}
          cluster={cluster}
          rowGapClass={index === 0 ? NAV_ROW_GAP : "mt-0.5"}
        />
      ))}
    </>
  );
}

function TopicConceptNav({
  trackId,
  topic,
  concepts,
  indentClass = NAV_NEST_STEP_3,
  groupIndentClass,
  conceptIndentClass,
  trackRailStepOne = false,
  ancestorTitle,
  tightTopGap = false,
}: {
  trackId: TrackId;
  topic: NavTopic;
  concepts: readonly NavConcept[];
  indentClass?: string;
  groupIndentClass?: string;
  conceptIndentClass?: string;
  trackRailStepOne?: boolean;
  ancestorTitle?: string;
  /** First concept/section row sits flush under an expanded cluster header. */
  tightTopGap?: boolean;
}) {
  return (
    <ConceptItems
      trackId={trackId}
      topic={topic}
      concepts={concepts}
      indentClass={indentClass}
      groupIndentClass={groupIndentClass}
      conceptIndentClass={conceptIndentClass}
      trackRailStepOne={trackRailStepOne}
      ancestorTitle={ancestorTitle}
      tightTopGap={tightTopGap}
    />
  );
}

/** Concepts or markdown groups directly under a cluster row (no topic title spacer). */
function ClusterSingleTopicConcepts({
  trackId,
  cluster,
  topic,
  clusterRowIndent = NAV_SUBJECT_CHILD_INDENT,
}: {
  trackId: TrackId;
  cluster: NavCluster;
  topic: NavTopic;
  clusterRowIndent?: string;
}) {
  const { query, mode, pathname, searching } = useSidebarChrome();
  const topicNavConcepts = useTopicNavConcepts();
  const navTopic = navTopicWithLiveConcepts(topic, pathname, topicNavConcepts);
  const concepts = visibleConcepts(navTopic, query, mode);
  const sidebarConcepts = searching
    ? concepts
    : filterInterviewConcepts(navTopic, concepts);
  const hasNestedTopics = (navTopic.nestedTopics?.length ?? 0) > 0;
  if (sidebarConcepts.length === 0 && !hasNestedTopics) {
    return null;
  }
  const conceptTreeIndents = navConceptTreeIndents(clusterRowIndent);
  return (
    <>
      {sidebarConcepts.length > 0 ? (
        <TopicConceptNav
          trackId={trackId}
          topic={navTopic}
          concepts={sidebarConcepts}
          groupIndentClass={conceptTreeIndents.group}
          conceptIndentClass={conceptTreeIndents.concept}
          ancestorTitle={cluster.title}
          tightTopGap
        />
      ) : null}
      {hasNestedTopics
        ? navTopic.nestedTopics!.map((nested, index) => (
            <TopicRow
              key={nested.slug}
              trackId={trackId}
              topic={nested}
              {...nestedTopicRowProps(index, "mt-0.5")}
            />
          ))
        : null}
    </>
  );
}

export const TopicRow = memo(function TopicRow({
  trackId,
  topic,
  compact = false,
  hideTitle = false,
  navKind = "topic",
  navId,
  linkHref,
  stackSiblingGap = false,
  ancestorTitle,
  nestIndentClass,
  displayTitle,
  rowGapClass = "",
  clusterHubIndexTopic = false,
}: {
  trackId: TrackId;
  topic: NavTopic;
  compact?: boolean;
  hideTitle?: boolean;
  navKind?: "cluster" | "topic";
  navId?: string;
  /** When set, navigation targets this href while fold state uses `topic.href`. */
  linkHref?: string;
  /** Extra bottom gap between this row and the next subject-cluster sibling. */
  stackSiblingGap?: boolean;
  /** Parent subject/track title — suppress duplicate group rows. */
  ancestorTitle?: string;
  /** One nest step past the parent cluster row (e.g. NoSQL → Intro). */
  nestIndentClass?: string;
  /** Row label when it differs from `topic.title` (flat catalog sections). */
  displayTitle?: string;
  /** Optional spacing class (nested section topics). */
  rowGapClass?: string;
  /**
   * Multi-topic cluster index topic (same URL as cluster hub) — parent cluster row
   * owns the active pill on the index route without a concept hash.
   */
  clusterHubIndexTopic?: boolean;
}) {
  const {
    query,
    mode,
    pathname,
    committedPathname,
    searching,
    first,
    onNavigate,
    goToPath,
  } = useSidebarChrome();
  const mobileNavOpen = useHandbookMobileNavOpen();
  const { highlightPathname, stackPathPins, routeTrackId } =
    useSidebarHighlight();
  const { activeConceptId } = useSidebarActive();
  const { fold, patchFold } = useScopedSidebarFold();
  const { topicHref: openTopicHref, clusterKey: openClusterKey } =
    fold(trackId);
  const { isBookmarked } = useSidebarBookmarks();
  const topicNavConcepts = useTopicNavConcepts();
  const sectionId = useSidebarFoldScope();
  const navHref = withHandbookSection(linkHref ?? topic.href, sectionId);
  const { pathname: navHrefPath, hash: navHrefHash } = splitHref(navHref);
  const topicHrefParts = splitHref(topic.href);
  const onSubjectHub =
    navKind === "cluster" &&
    Boolean(navId) &&
    navHrefHash.length > 0 &&
    pathname === navHrefPath;
  const hubClusterKey =
    onSubjectHub && navId ? clusterKey(navHrefPath, navId) : null;
  const navTopic = navTopicWithLiveConcepts(
    topic,
    pathname === topic.href || onSubjectHub ? pathname : navHrefPath,
    topicNavConcepts,
  );
  const onConspectClusterTopicPage =
    navKind === "cluster" &&
    Boolean(navId) &&
    navHrefHash.length === 0 &&
    (isActiveHref(pathname, navHrefPath) ||
      navTopicTreeContainsHref(navTopic, pathname));
  const nestedTopics = topic.nestedTopics ?? [];
  const hasNestedTopics = nestedTopics.length > 0;
  const nestedOnPath =
    !searching &&
    nestedTopics.some((nested) => isActiveHref(highlightPathname, nested.href));
  const nestedOpen =
    hasNestedTopics &&
    nestedTopics.some((nested) => openTopicHref === nested.href);
  const hubClusterActive = onSubjectHub && activeConceptId === navId;
  const hubSectionCluster = {
    id: navId ?? "",
    title: topic.title,
    href: navHref,
    topics: [navTopic],
  };
  const hubConceptActive =
    (onSubjectHub || onConspectClusterTopicPage) &&
    Boolean(navId) &&
    activeConceptId.length > 0 &&
    (onSubjectHub
      ? clusterHasActiveConcept(hubSectionCluster, activeConceptId)
      : clusterHasActiveConceptOnPath(
          hubSectionCluster,
          activeConceptId,
          highlightPathname,
        ));
  const hubClusterOpen = Boolean(
    hubClusterKey && openClusterKey === hubClusterKey,
  );
  /** Intro groups share `topic.href` with the subject hub; only highlight the active section. */
  const isSubjectHubSectionRow =
    navKind === "cluster" &&
    isActiveHref(highlightPathname, topic.href) &&
    navHrefHash.length > 0;
  const onTopicPage =
    hrefPathMatchesHighlight(
      highlightPathname,
      activeConceptId,
      navHrefPath,
      navHrefHash,
    ) ||
    hrefPathMatchesHighlight(
      highlightPathname,
      activeConceptId,
      topicHrefParts.pathname,
      topicHrefParts.hash,
    ) ||
    (navHrefHash.length === 0 &&
      topicHrefParts.hash.length === 0 &&
      navTopicTreeContainsHref(navTopic, highlightPathname));
  const clusterHubIndexAtLeaf =
    clusterHubIndexTopic &&
    activeConceptId.length === 0 &&
    isActiveHref(highlightPathname, navTopic.href);
  const active = isSubjectHubSectionRow
    ? hubClusterActive || hubConceptActive
    : (!clusterHubIndexAtLeaf &&
        (hrefPathMatchesHighlight(
          highlightPathname,
          activeConceptId,
          navHrefPath,
          navHrefHash,
        ) ||
          hrefPathMatchesHighlight(
            highlightPathname,
            activeConceptId,
            topicHrefParts.pathname,
            topicHrefParts.hash,
          ))) ||
      hubClusterActive ||
      hubConceptActive;
  const isHitTopic =
    first?.pathname === navHrefPath &&
    (navHrefHash.length === 0 ? first.hash === "" : first.hash === navHrefHash);
  const isFirstTopic = isHitTopic && first.hash === "";
  const concepts = visibleConcepts(navTopic, query, mode);
  const hasConcepts = concepts.length > 0;
  const sidebarConcepts = searching
    ? concepts
    : filterInterviewConcepts(navTopic, concepts);
  const hasConceptGroups = navTopic.concepts.some((concept) =>
    Boolean(concept.group),
  );
  const showInterviewConcepts = shouldShowInterviewTopicSidebarConcepts(
    sectionId,
    navTopic,
    sidebarConcepts.length,
  );
  const showConceptNav =
    showInterviewConcepts ||
    ((!navTopic.hideSidebarConcepts || hasConceptGroups) &&
      sidebarConcepts.length > 0 &&
      (!hasNestedTopics || navTopic.concepts.length > 0));
  const showTopicFold =
    (showConceptNav &&
      shouldShowTopicConceptFold(
        navTopic.title,
        navTopic.concepts,
        sidebarConcepts.length,
      )) ||
    (hasNestedTopics && nestedTopics.length > 1) ||
    (hasNestedTopics && sidebarConcepts.length > 0) ||
    (onSubjectHub && showConceptNav);
  const showLoneNested =
    hasNestedTopics && nestedTopics.length === 1 && !showConceptNav;
  const topicOnScopePage =
    onSubjectHub ||
    onConspectClusterTopicPage ||
    (onTopicPage && !clusterHubIndexAtLeaf);
  const topicScopeActive =
    onTopicPage ||
    (!searching && openTopicHrefMatches(openTopicHref, navTopic.href));
  const topicGroupOpen = topicGroupFoldOpen(
    navTopic.href,
    sidebarConcepts,
    openClusterKey,
    sectionId,
  );
  const pathLeafConceptId =
    !searching && isConceptLeafPathname(highlightPathname)
      ? conceptIdFromPathname(highlightPathname, sidebarConcepts)
      : "";
  const effectiveActiveConceptId = pathLeafConceptId || activeConceptId;
  const childConceptActive =
    !searching &&
    effectiveActiveConceptId.length > 0 &&
    topicHasActiveSectionOrConcept(sidebarConcepts, effectiveActiveConceptId) &&
    navTopicRowIsLeafAtPath(navTopic, highlightPathname);
  /** Intro concept groups share `topic.href` with the subject hub URL — never key off `openTopicHref` alone. */
  const topicFoldOpen = onSubjectHub
    ? hubClusterOpen ||
      hubClusterActive ||
      hubConceptActive ||
      nestedOpen ||
      nestedOnPath ||
      (showTopicFold && openTopicHrefMatches(openTopicHref, navTopic.href))
    : (hrefPathMatchesHighlight(
        committedPathname,
        activeConceptId,
        navHrefPath,
        navHrefHash,
      ) &&
        navHrefHash.length === 0) ||
      openTopicHrefMatches(openTopicHref, navTopic.href) ||
      topicGroupOpen ||
      nestedOpen ||
      nestedOnPath ||
      hubClusterOpen ||
      hubConceptActive ||
      (onConspectClusterTopicPage && hubConceptActive) ||
      childConceptActive ||
      shouldOpenInterviewTopicFold(
        sectionId,
        navTopic,
        onTopicPage,
        childConceptActive,
      );
  const topicDrillOpen = !searching && showTopicFold && topicFoldOpen;
  const topicDrillFocused = topicDrillOpen && topicOnScopePage;
  const topicOpen = hideTitle
    ? showConceptNav
    : searching
      ? showConceptNav || hasNestedTopics
      : (showTopicFold && topicFoldOpen) ||
        (onTopicPage &&
          hasConceptGroups &&
          (topicFoldOpen || topicGroupOpen || childConceptActive)) ||
        (onSubjectHub && (hubClusterOpen || hubConceptActive));
  const topicLeafAtPath = navTopicRowIsLeafAtPath(navTopic, highlightPathname);
  const topicRowFocused = navTopicRowFocusedHighlight(
    isHitTopic,
    active ||
      childConceptActive ||
      (topicScopeActive && topicOnScopePage && topicLeafAtPath),
    topicDrillFocused,
  );
  const topicAncestorActive =
    topicRowFocused ||
    hubConceptActive ||
    childConceptActive ||
    (topicScopeActive &&
      activeConceptId.length > 0 &&
      (topicOnScopePage || childConceptActive));
  const topicFoldHighlighted =
    topicAncestorActive ||
    (topicGroupOpen && topicOnScopePage) ||
    (!searching &&
      showTopicFold &&
      (topicFoldOpen || topicOpen) &&
      topicOnScopePage);
  const onPath =
    !searching &&
    (active ||
      nestedOnPath ||
      hubConceptActive ||
      hubClusterOpen ||
      topicDrillFocused ||
      childConceptActive ||
      (topicScopeActive &&
        activeConceptId.length > 0 &&
        (topicOnScopePage || childConceptActive)));
  const mobileLeaf = topicIsMobileNavLeaf(
    active,
    highlightPathname,
    navTopic.href,
    activeConceptId,
    nestedOnPath,
  );
  const pinPath = navPathPinnedForTrack(
    trackId,
    routeTrackId,
    onPath,
    mobileLeaf,
    stackPathPins,
  );
  const topicBookmarked = isBookmarked(navTopic.href);
  /** Right-edge alignment for compact leaves — spacer only, no fake expand affordance. */
  const compactLeafChevronSpacer = compact && !showTopicFold;
  // Flatten sticky headers into the track list so nested containing blocks cannot
  // drag Core/Structure above Frontend/HTML while siblings scroll.
  const indent = compact ? (nestIndentClass ?? NAV_SUBJECT_CHILD_INDENT) : "";
  const conceptTreeIndents = navConceptTreeIndents(indent, {
    firstRowUnderTrackRail: hideTitle,
  });
  const clusterHeaderGap =
    stackSiblingGap && !(showTopicFold && topicOpen)
      ? `${NAV_ROW_GAP} mb-1.5`
      : NAV_ROW_GAP;
  const topicRowLabel = displayTitle ?? topic.title;
  const flushConceptSections =
    navKind === "cluster" || (compact && showTopicFold);
  const tightConceptGroupsUnderTopic =
    flushConceptSections ||
    (navTopic.hideSidebarConcepts && topicOpen && showConceptNav);

  if (hideTitle) {
    if (!showConceptNav && !hasNestedTopics) {
      return null;
    }
    return (
      <li className="contents">
        <ul className="contents">
          {showConceptNav ? (
            <TopicConceptNav
              trackId={trackId}
              topic={navTopic}
              concepts={sidebarConcepts}
              groupIndentClass={conceptTreeIndents.group}
              conceptIndentClass={conceptTreeIndents.concept}
              trackRailStepOne={hideTitle}
              ancestorTitle={ancestorTitle}
              tightTopGap={ancestorTitle != null || flushConceptSections}
            />
          ) : null}
          {nestedTopics.map((nested, index) => (
            <TopicRow
              key={nested.slug}
              trackId={trackId}
              topic={nested}
              {...nestedTopicRowProps(
                index,
                index === 0 && !showConceptNav ? NAV_ROW_GAP : "mt-0.5",
              )}
            />
          ))}
        </ul>
      </li>
    );
  }

  return (
    <li className="contents">
      <Link
        href={navHref}
        prefetch={false}
        scroll={false}
        data-nav={navKind}
        data-nav-id={navId ?? topic.slug}
        data-nav-path={pinPath ? "true" : undefined}
        data-nav-pin={navKind === "cluster" && pinPath ? "cluster" : undefined}
        onClick={(event) => {
          if (onSubjectHub && navId) {
            event.preventDefault();
            pinNavForHref(event.currentTarget, pathname, navHref);
            const key = hubClusterKey!;
            if (
              !isConceptGroupSectionId(navId) &&
              isConceptGroupSectionId(activeConceptId)
            ) {
              const hashFragment = `#${navId}`;
              if (!searching) {
                patchFold(trackId, { clusterKey: key, topicHref: null });
              }
              applySidebarClusterFoldHash(pathname, hashFragment);
              return;
            }
            const hashFragment = `#${navId}`;
            const sameHash = window.location.hash === hashFragment;
            const click = subjectHubClusterFoldClick(
              openClusterKey,
              key,
              navId,
              hashFragment,
              sameHash,
              hubClusterActive,
              {
                foldVisuallyOpen:
                  hubClusterOpen || hubClusterActive || hubConceptActive,
              },
            );
            if (!searching) {
              patchFold(trackId, {
                clusterKey: click.clusterKey,
                topicHref: null,
              });
            }
            applySidebarClusterFoldHash(pathname, click.replaceHashWith);
            return;
          }
          if (mobileNavOpen && !searching && showTopicFold) {
            event.preventDefault();
            pinNavElement(event.currentTarget, {
              hold: false,
              scrollIntoView: false,
            });
            patchFold(trackId, {
              ...topicConceptFoldClick(
                openTopicHref,
                navTopic.href,
                openTopicHref === navTopic.href,
              ),
            });
            return;
          }
          const onTopicPageNow = isActiveHref(highlightPathname, navTopic.href);
          if (onTopicPageNow) {
            event.preventDefault();
            pinNavElement(event.currentTarget, {
              hold: false,
              scrollIntoView: false,
            });
            if (window.location.hash) {
              applySameDocumentHref(pathname, "", pathname);
            }
            if (!searching && showTopicFold) {
              patchFold(trackId, {
                ...topicConceptFoldClick(openTopicHref, navTopic.href),
              });
            }
            if (!showTopicFold) {
              closeNavSoon(onNavigate);
            }
            return;
          }
          pinNavForHref(event.currentTarget, pathname, topic.href);
          event.preventDefault();
          patchFold(trackId, {
            topicHref: showTopicFold ? topic.href : null,
          });
          navigateHandbook(topic.href, pathname, goToPath);
          closeNavSoon(onNavigate, showTopicFold);
        }}
        data-search-hit={isFirstTopic ? "true" : undefined}
        aria-current={active ? "page" : undefined}
        aria-expanded={showTopicFold ? topicOpen : undefined}
        className={`${(compact ? rowClassNested : rowClass)(
          navPathHighlightedForTrack(
            trackId,
            routeTrackId,
            topicFoldHighlighted,
            onPath,
            stackPathPins,
          ),
          pinPath,
          indent,
        )} ${clusterHeaderGap}${rowGapClass ? ` ${rowGapClass}` : ""}`}
      >
        <span className="flex min-w-0 flex-1 items-start gap-1.5">
          <RowTitle
            text={topicRowLabel}
            query={query}
            marker={compact && showTopicFold}
            open={topicOpen}
          />
        </span>
        {topicBookmarked ? <BookmarkStar /> : null}
        {showTopicFold ? (
          <span className="mt-0.5 shrink-0">
            <NavChevron open={topicOpen} large />
          </span>
        ) : compactLeafChevronSpacer ? (
          <span
            className="mt-0.5 shrink-0 invisible pointer-events-none"
            aria-hidden="true"
          >
            <NavChevron open={false} large />
          </span>
        ) : null}
      </Link>
      <NavFold
        open={showLoneNested || (topicOpen && showTopicFold)}
        instant={navFoldInstant(searching, stackPathPins)}
        unbox
      >
        <ul className="contents">
          {showConceptNav ? (
            <TopicConceptNav
              trackId={trackId}
              topic={navTopic}
              concepts={sidebarConcepts}
              groupIndentClass={conceptTreeIndents.group}
              conceptIndentClass={conceptTreeIndents.concept}
              ancestorTitle={ancestorTitle}
              tightTopGap={tightConceptGroupsUnderTopic}
            />
          ) : null}
          {nestedTopics.map((nested, index) => (
            <TopicRow
              key={nested.slug}
              trackId={trackId}
              topic={nested}
              {...nestedTopicRowProps(
                index,
                index === 0 ? NAV_ROW_GAP : "mt-0.5",
              )}
            />
          ))}
        </ul>
      </NavFold>
    </li>
  );
});

export const ClusterRow = memo(function ClusterRow({
  trackId,
  trackHref,
  subjectHref: subjectPath,
  subjectSlug,
  subjectClusters,
  cluster,
  hubFoldExclusive = false,
  leafInSidebar = false,
  nestIndentClass,
}: {
  trackId: TrackId;
  /** Track hub href — desktop path rules (e.g. no expand on `/backend` only). */
  trackHref?: string;
  subjectHref: string;
  subjectSlug?: string;
  subjectClusters?: readonly NavCluster[];
  cluster: NavCluster;
  /** Handbook clusters that share the subject hub with collapsible sections. */
  hubFoldExclusive?: boolean;
  /** Conspect subject hubs: cluster rows are leaves (no topic/concept folds). */
  leafInSidebar?: boolean;
  /** Override nest step when this cluster is nested under another cluster row. */
  nestIndentClass?: string;
}) {
  const {
    query,
    mode,
    pathname,
    committedPathname,
    searching,
    first,
    goToPath,
    onNavigate,
  } = useSidebarChrome();
  const navCommittedPath =
    committedPathname ||
    (typeof window !== "undefined" ? window.location.pathname : "/");
  const { highlightPathname, stackPathPins, routeTrackId, syncRevision } =
    useSidebarHighlight();
  void syncRevision;
  const { fold, patchFold } = useScopedSidebarFold();
  const sectionId = useSidebarFoldScope();
  const { clusterKey: openClusterKey } = fold(trackId);
  const { activeConceptId, syncRevision: activeSyncRevision } =
    useSidebarActive();
  void activeSyncRevision;
  const topicNavConcepts = useTopicNavConcepts();
  const onlyTopic = cluster.topics.length === 1 ? cluster.topics[0] : null;
  const titleTwinDedicatedClusterEarly = isTitleTwinDedicatedCluster(cluster);
  const multiTopicCatalogClusterEarly =
    clusterHasMultiTopicChildren(cluster) && !titleTwinDedicatedClusterEarly;
  const navigateHref = multiTopicCatalogClusterEarly
    ? multiTopicClusterDrillHref(cluster)
    : clusterNavigateHref(cluster, sectionId, subjectPath, trackId);
  const hubSingleTopic = onlyTopic !== null && onlyTopic.href === subjectPath;
  const singleTopicAsTopicRow =
    onlyTopic && cluster.id === onlyTopic.slug && !hubSingleTopic;
  const hasNestedGroups = (cluster.nestedClusters?.length ?? 0) > 0;
  const foldTopicUnderCluster =
    !isConceptGroupSectionId(cluster.id) &&
    !hasNestedGroups &&
    onlyTopic !== null &&
    !singleTopicAsTopicRow &&
    (hubSingleTopic || areRedundantNavTitles(cluster.title, onlyTopic.title));

  const conspectSingleTopicExpand =
    conspectSingleTopicClusterExpandsInSidebar(cluster);
  const clusterLeafMode =
    leafInSidebar &&
    !searching &&
    !conspectSingleTopicExpand &&
    !hasNestedGroups &&
    !clusterHasMultiTopicChildren(cluster);
  const clusterNestIndent =
    nestIndentClass ?? clusterRowNestIndent(navigateHref, subjectPath);

  if (clusterLeafMode) {
    if (hasNestedGroups) {
      return (
        <>
          {cluster.nestedClusters?.map((nested, nestedIndex) => (
            <ClusterRow
              key={`${cluster.id}:${nested.href}:${nestedIndex}`}
              trackId={trackId}
              trackHref={trackHref}
              subjectHref={subjectPath}
              cluster={nested}
              leafInSidebar
              nestIndentClass={NAV_CLUSTER_DEEPER_INDENT}
            />
          ))}
        </>
      );
    }
    const onHub = isActiveHref(pathname, subjectPath);
    const active = onHub && activeConceptId === cluster.id;
    const hubConceptActive =
      activeConceptId.length > 0 &&
      (onHub
        ? clusterHasActiveConcept(cluster, activeConceptId)
        : clusterHasActiveConceptOnPath(
            cluster,
            activeConceptId,
            highlightPathname,
          ));
    const topicMatchesPath =
      isActiveHref(highlightPathname, navigateHref) ||
      cluster.topics.some((topic) =>
        navTopicTreeContainsHref(topic, highlightPathname),
      );
    const isHitCluster =
      first?.pathname === subjectPath && first.hash === `#${cluster.id}`;
    const key = clusterKey(subjectPath, cluster.id);
    const hubSection = onlyTopic
      ? conspectSubjectHubSectionWithConcepts(cluster, subjectPath)
      : false;
    const hubTopicNav = onlyTopic
      ? navTopicWithLiveConcepts(onlyTopic, pathname, topicNavConcepts)
      : null;
    const sidebarConcepts =
      hubTopicNav !== null
        ? searching
          ? visibleConcepts(hubTopicNav, query, mode)
          : filterInterviewConcepts(
              hubTopicNav,
              visibleConcepts(hubTopicNav, query, mode),
            )
        : [];
    const sidebarSchema = navSidebarSchema(sectionId);
    const showHubSectionConcepts =
      sidebarSchema.mode === "two-level" &&
      sidebarSchema.hubSectionConcepts &&
      hubSection &&
      hubTopicNav !== null &&
      !hubTopicNav.hideSidebarConcepts &&
      sidebarConcepts.length > 0;
    const sectionConceptsOpen =
      showHubSectionConcepts &&
      (active || hubConceptActive || openClusterKey === key);
    const hubClusterFoldOpen =
      !searching &&
      (showHubSectionConcepts ? sectionConceptsOpen : openClusterKey === key);
    const onPath =
      !searching &&
      (active || hubConceptActive || topicMatchesPath || hubClusterFoldOpen);
    const pinPath = navPathPinnedForTrack(
      trackId,
      routeTrackId,
      onPath,
      active,
      stackPathPins,
    );
    const clusterLeafOpen = showHubSectionConcepts
      ? sectionConceptsOpen
      : hubClusterFoldOpen;
    const clusterSubjectHubMobileHighlight =
      navClusterSubjectHubMobileHighlight(
        onHub,
        clusterLeafOpen,
        onPath,
        stackPathPins,
      );

    return (
      <li className="contents">
        <Link
          href={navigateHref}
          prefetch={false}
          scroll={false}
          data-nav="cluster"
          data-nav-id={cluster.id}
          data-nav-path={pinPath ? "true" : undefined}
          data-nav-pin={pinPath ? "cluster" : undefined}
          onClick={(event) => {
            pinNavForHref(event.currentTarget, pathname, navigateHref);
            if (onHub) {
              event.preventDefault();
              if (
                navigateMultiTopicClusterFromHub(
                  trackId,
                  searching,
                  patchFold,
                  subjectPath,
                  key,
                  cluster,
                  pathname,
                  goToPath,
                  onNavigate,
                )
              ) {
                return;
              }
              const hashFragment = `#${cluster.id}`;
              const sameHash = window.location.hash === hashFragment;
              const click = subjectHubClusterFoldClick(
                openClusterKey,
                key,
                cluster.id,
                hashFragment,
                sameHash,
                active,
                {
                  hubSectionConceptsMode: showHubSectionConcepts,
                  sectionConceptsOpen,
                  foldVisuallyOpen: clusterRowToggleOpen(openClusterKey, key, {
                    active,
                    hubConceptActive,
                    nestedClusterFoldOpen: false,
                    clusterDomId: cluster.id,
                  }),
                },
              );
              if (!searching) {
                patchFold(trackId, {
                  clusterKey: click.clusterKey,
                  ...(hubFoldExclusive && !click.closing
                    ? { sectionKey: null, topicHref: null }
                    : {}),
                });
              }
              applySidebarClusterFoldHash(pathname, click.replaceHashWith);
              return;
            }
            if (!searching && offHubClusterFoldCollapse(openClusterKey, key)) {
              event.preventDefault();
              patchFold(trackId, { clusterKey: null });
              return;
            }
            patchFold(trackId, { clusterKey: key });
            queueHandbookNavigate(navigateHref);
            closeNavSoon(
              onNavigate,
              conspectClusterExpandsInSidebar(cluster) ||
                cluster.topics.length > 1,
            );
          }}
          data-search-hit={isHitCluster ? "true" : undefined}
          aria-current={active ? "location" : undefined}
          aria-expanded={
            showHubSectionConcepts ? sectionConceptsOpen : undefined
          }
          className={`${rowClassNested(
            navPathHighlightedForTrack(
              trackId,
              routeTrackId,
              isHitCluster ||
                active ||
                hubClusterFoldOpen ||
                clusterSubjectHubMobileHighlight,
              onPath,
              stackPathPins,
            ),
            pinPath,
            clusterNestIndent,
          )} ${NAV_ROW_GAP}`}
        >
          <RowTitle
            text={cluster.title}
            query={query}
            marker={
              showHubSectionConcepts || isConceptGroupSectionId(cluster.id)
            }
            open={
              showHubSectionConcepts
                ? sectionConceptsOpen
                : active || hubConceptActive || openClusterKey === key
            }
          />
          {showHubSectionConcepts ? (
            <NavChevron open={sectionConceptsOpen} />
          ) : null}
        </Link>
        {showHubSectionConcepts && hubTopicNav ? (
          <NavFold
            open={sectionConceptsOpen}
            instant={navFoldInstant(searching, stackPathPins)}
            unbox
          >
            <ul className="contents">
              <TopicConceptNav
                trackId={trackId}
                topic={hubTopicNav}
                concepts={sidebarConcepts}
                groupIndentClass={
                  navConceptTreeIndents(clusterNestIndent).group
                }
                conceptIndentClass={
                  navConceptTreeIndents(clusterNestIndent).concept
                }
              />
            </ul>
          </NavFold>
        ) : null}
      </li>
    );
  }

  if (singleTopicAsTopicRow) {
    return (
      <TopicRow
        trackId={trackId}
        topic={onlyTopic}
        compact
        navKind="cluster"
        navId={cluster.id}
        nestIndentClass={clusterNestIndent}
      />
    );
  }

  if (foldTopicUnderCluster && onlyTopic) {
    return (
      <TopicRow
        trackId={trackId}
        topic={{ ...onlyTopic, title: cluster.title }}
        linkHref={navigateHref}
        compact
        navKind="cluster"
        navId={cluster.id}
        nestIndentClass={clusterNestIndent}
        stackSiblingGap={!leafInSidebar}
        ancestorTitle={cluster.title}
      />
    );
  }

  const conceptGroupTopicPath = splitHref(navigateHref).pathname || subjectPath;
  const key = conceptGroupClusterKey(cluster, subjectPath, sectionId, trackId);
  /** Prefer committed path; fall back to window when soft-nav lags behind a hub fold click. */
  const onHub =
    isActiveHref(navCommittedPath, subjectPath) ||
    (typeof window !== "undefined" &&
      isActiveHref(window.location.pathname, subjectPath));
  const titleTwinDedicatedCluster = isTitleTwinDedicatedCluster(cluster);
  const clusterTargetPath = titleTwinClusterTargetPath(
    navigateHref,
    subjectPath,
  );
  const onTopicPage =
    isConceptGroupSectionId(cluster.id) &&
    (isActiveHref(pathname, conceptGroupTopicPath) ||
      cluster.topics.some((topic) =>
        navTopicTreeContainsHref(topic, pathname),
      ));
  const navigateHrefParts = splitHref(navigateHref);
  const topicMatchesPath =
    hrefPathMatchesHighlight(
      highlightPathname,
      activeConceptId,
      navigateHrefParts.pathname,
      navigateHrefParts.hash,
    ) ||
    (!isConceptGroupSectionId(cluster.id) &&
      cluster.topics.some((topic) =>
        navTopicTreeContainsHref(topic, highlightPathname),
      ));
  const hashMatchesCluster = clusterHashMatchesRow(cluster.id, activeConceptId);
  const active =
    (onHub && hashMatchesCluster) || (onTopicPage && hashMatchesCluster);
  const topicPathOpensCluster =
    !isConceptGroupSectionId(cluster.id) && topicMatchesPath;
  const hubConceptActive =
    activeConceptId.length > 0 &&
    (onHub
      ? clusterHasActiveConcept(cluster, activeConceptId)
      : (onTopicPage || topicMatchesPath) &&
        clusterHasActiveConceptOnPath(
          cluster,
          activeConceptId,
          highlightPathname,
        ));
  const nestedClusterFoldOpen = nestedClusterFoldMatches(
    cluster,
    subjectPath,
    sectionId,
    trackId,
    openClusterKey,
    activeConceptId,
    onHub,
    highlightPathname,
  );
  const clusterFoldOpen = !searching && openClusterKey === key;
  const clusterToggleOpen = clusterRowToggleOpen(openClusterKey, key, {
    active,
    hubConceptActive,
    nestedClusterFoldOpen,
    clusterDomId: cluster.id,
  });
  const onHubIndex = onHub && activeConceptId.length === 0;
  const topicPathPinsRow = clusterTopicPathPinsRow(
    cluster,
    topicMatchesPath,
    onHub,
    hubSingleTopic,
    onHubIndex,
  );
  const topicPageClusterUserOpen = topicPageClusterFoldExpanded(
    topicPathOpensCluster,
    clusterFoldOpen,
    nestedClusterFoldOpen,
  );
  const multiTopicCatalogCluster =
    clusterHasMultiTopicChildren(cluster) && !titleTwinDedicatedCluster;
  /** NoSQL-style: keep child topics visible while any cluster topic is on the path. */
  const pinMultiTopicChildList = multiTopicCatalogCluster && topicPathPinsRow;
  const pathMayExpandClusterFold =
    trackHref === undefined
      ? true
      : navFoldExpandFromPath(
          stackPathPins,
          trackId,
          routeTrackId,
          highlightPathname,
          trackHref,
        );
  const clusterFoldExpanded = clusterNavFoldExpanded({
    searching,
    clusterFoldOpen,
    pathMayExpandClusterFold,
    active,
    nestedClusterFoldOpen,
    topicPageClusterUserOpen,
    clusterId: cluster.id,
    hashMatchesCluster,
    hubConceptActive,
    hubFoldExclusive,
    openClusterKey,
    clusterKey: key,
  });
  const clusterOpen = clusterNavFoldOpen(
    pinMultiTopicChildList,
    clusterFoldExpanded,
  );
  const clusterChevronDisplay = clusterChevronDisplayOpen(
    pinMultiTopicChildList,
    clusterOpen,
    clusterFoldExpanded,
  );
  const isHitCluster =
    first?.pathname === subjectPath && first.hash === `#${cluster.id}`;
  const clusterFoldOnPath =
    clusterFoldOpen &&
    (onHub || topicMatchesPath || active || hubConceptActive);
  const onPath =
    !searching &&
    (active ||
      hubConceptActive ||
      nestedClusterFoldOpen ||
      topicPageClusterUserOpen ||
      clusterFoldOnPath ||
      (isConceptGroupSectionId(cluster.id) &&
        (hashMatchesCluster ||
          hubConceptActive ||
          (onTopicPage &&
            clusterHasActiveConceptOnPath(
              cluster,
              activeConceptId,
              highlightPathname,
            )))) ||
      topicPathPinsRow);
  const pinPath = navPathPinnedForTrack(
    trackId,
    routeTrackId,
    onPath,
    active,
    stackPathPins,
  );
  const clusterFoldDrillHighlight = clusterFoldDrillHighlighted({
    searching,
    clusterOpen,
    onHub,
    clusterFoldOpen,
    hashMatchesCluster,
    topicMatchesPath,
    active,
    hubConceptActive,
    nestedClusterFoldOpen,
    topicPageClusterUserOpen,
    clusterIsConceptGroupSection: isConceptGroupSectionId(cluster.id),
  });
  const clusterSubjectHubMobileHighlight = navClusterSubjectHubMobileHighlight(
    onHub,
    clusterOpen,
    onPath,
    stackPathPins,
  );
  const nestedSidebarConceptCount = cluster.topics.reduce(
    (count, topic) => count + topic.concepts.length,
    0,
  );

  return (
    <li className="contents">
      <Link
        href={navigateHref}
        prefetch={false}
        scroll={false}
        data-nav="cluster"
        data-nav-id={cluster.id}
        data-nav-path={pinPath ? "true" : undefined}
        data-nav-pin={pinPath ? "cluster" : undefined}
        data-nav-fold={clusterFoldOpen ? "true" : undefined}
        onClick={(event) => {
          pinNavForHref(event.currentTarget, navCommittedPath, navigateHref);
          if (
            multiTopicCatalogCluster &&
            clusterRowOnCatalogTopicPage(
              cluster,
              navCommittedPath,
              clusterTargetPath,
            )
          ) {
            event.preventDefault();
          }
          if (
            !searching &&
            titleTwinDedicatedCluster &&
            shouldNavigateToTitleTwinCluster(
              navCommittedPath,
              navigateHref,
              subjectPath,
            )
          ) {
            event.preventDefault();
            openClusterNavigateInSidebar(
              event,
              trackId,
              searching,
              patchFold,
              cluster,
              key,
              navigateHref,
              navCommittedPath,
              goToPath,
              onNavigate,
            );
            return;
          }
          if (onHub) {
            event.preventDefault();
            if (titleTwinDedicatedCluster) {
              openClusterNavigateInSidebar(
                event,
                trackId,
                searching,
                patchFold,
                cluster,
                key,
                navigateHref,
                navCommittedPath,
                goToPath,
                onNavigate,
              );
              return;
            }
            if (
              navigateMultiTopicClusterFromHub(
                trackId,
                searching,
                patchFold,
                subjectPath,
                key,
                cluster,
                navCommittedPath,
                goToPath,
                onNavigate,
              )
            ) {
              return;
            }
            const dedicatedTopicFromHub =
              !isConceptGroupSectionId(cluster.id) &&
              !isActiveHref(subjectPath, clusterTargetPath);
            const hubClusterFoldVisuallyOpen =
              !searching && (openClusterKey === key || clusterToggleOpen);
            if (
              (dedicatedTopicFromHub ||
                !isActiveHref(navCommittedPath, clusterTargetPath)) &&
              !hubClusterFoldVisuallyOpen
            ) {
              const drillHref = multiTopicCatalogCluster
                ? multiTopicClusterDrillHref(cluster)
                : navigateHref;
              if (!searching) {
                patchFold(trackId, {
                  subjectHref: subjectPath,
                  clusterKey: key,
                  topicHref: null,
                });
              }
              /** Optimistic path highlight before router commits (avoids grey until reload). */
              queueHandbookNavigate(drillHref, navCommittedPath);
              navigateHandbook(drillHref, navCommittedPath, goToPath);
              closeNavSoon(
                onNavigate,
                conspectClusterExpandsInSidebar(cluster) ||
                  (cluster.nestedClusters?.length ?? 0) > 0,
              );
              return;
            }
            const childConceptGroupFocused =
              !isConceptGroupSectionId(cluster.id) &&
              isConceptGroupSectionId(activeConceptId);
            if (childConceptGroupFocused) {
              const hashFragment = `#${cluster.id}`;
              const topicHref = clusterSidebarTopicHref(cluster);
              if (!searching) {
                patchFold(trackId, {
                  clusterKey: key,
                  ...(topicHref ? { topicHref } : {}),
                });
              }
              applySidebarClusterFoldHash(pathname, hashFragment);
              return;
            }
            const hashFragment = `#${cluster.id}`;
            const sameHash = window.location.hash === hashFragment;
            const click = subjectHubClusterFoldClick(
              openClusterKey,
              key,
              cluster.id,
              hashFragment,
              sameHash,
              active,
              { foldVisuallyOpen: clusterToggleOpen },
            );
            if (!searching) {
              const topicHref =
                click.clusterKey && !click.closing
                  ? clusterSidebarTopicHref(cluster)
                  : null;
              patchFold(trackId, {
                clusterKey: click.clusterKey,
                ...(topicHref
                  ? { topicHref }
                  : click.closing
                    ? { topicHref: null }
                    : {}),
                ...(hubFoldExclusive && !click.closing
                  ? { sectionKey: null, topicHref: null }
                  : {}),
              });
            }
            applySidebarClusterFoldHash(pathname, click.replaceHashWith);
            return;
          }
          if (onTopicPage) {
            event.preventDefault();
            const hashFragment = `#${cluster.id}`;
            const sameHash = window.location.hash === hashFragment;
            const groupHashActive = hashMatchesCluster;
            const click = topicPageConceptGroupClick(
              openClusterKey,
              key,
              hashFragment,
              sameHash,
              groupHashActive,
              clusterToggleOpen,
            );
            const topicHref = cluster.topics[0]?.href ?? null;
            if (!searching) {
              patchFold(trackId, {
                clusterKey: click.clusterKey,
                ...(topicHref ? { topicHref } : {}),
              });
            }
            applyConceptGroupFoldHash(
              pathname,
              click,
              nestedSidebarConceptCount > 0,
              false,
              cluster.topics.some((row) => row.hideSidebarConcepts),
            );
            return;
          }
          const onCatalogTopicPage = clusterRowOnCatalogTopicPage(
            cluster,
            navCommittedPath,
            clusterTargetPath,
          );
          if (onCatalogTopicPage && !onHub) {
            event.preventDefault();
            const titleTwinOnTopicPage =
              (cluster.nestedClusters?.length ?? 0) > 0 &&
              !isConceptGroupSectionId(cluster.id);
            if (titleTwinOnTopicPage) {
              event.preventDefault();
              const onClusterTopic = isActiveHref(
                navCommittedPath,
                clusterTargetPath,
              );
              const locationHash =
                typeof window !== "undefined"
                  ? hashIdFrom(window.location.hash)
                  : "";
              if (onClusterTopic) {
                if (locationHash.length > 0 || activeConceptId.length > 0) {
                  if (!searching) {
                    patchFold(trackId, {
                      subjectHref: subjectPath,
                      clusterKey: key,
                      topicHref: navigateHref,
                    });
                  }
                  navigateHandbook(navigateHref, navCommittedPath, goToPath);
                  return;
                }
                if (
                  persistedClusterFoldOpen(
                    clusterFoldOpen,
                    nestedClusterFoldOpen,
                  )
                ) {
                  if (!searching) {
                    patchFold(trackId, {
                      clusterKey: null,
                      topicHref: navigateHref,
                    });
                  }
                  return;
                }
              }
              if (!searching) {
                patchFold(trackId, {
                  subjectHref: subjectPath,
                  clusterKey: key,
                  topicHref: navigateHref,
                });
              }
              if (!isActiveHref(navCommittedPath, clusterTargetPath)) {
                navigateHandbook(navigateHref, navCommittedPath, goToPath);
                closeNavSoon(
                  onNavigate,
                  (cluster.nestedClusters?.length ?? 0) > 0,
                );
              }
              return;
            }
            const hashFragment = `#${cluster.id}`;
            const sameHash = window.location.hash === hashFragment;
            const click = topicPageClusterFoldClick(
              openClusterKey,
              key,
              hashFragment,
              sameHash,
              hashMatchesCluster,
              persistedClusterFoldOpen(clusterFoldOpen, nestedClusterFoldOpen),
            );
            const topicHref = multiTopicCatalogCluster
              ? null
              : (cluster.topics[0]?.href ?? null);
            if (!searching) {
              patchFold(trackId, {
                clusterKey: click.clusterKey,
                ...(topicHref && click.clusterKey ? { topicHref } : {}),
                ...(click.closing ? { topicHref: null } : {}),
              });
            }
            applySidebarClusterFoldHash(
              pathname,
              sidebarClusterFoldHashOnClick(
                navCommittedPath,
                subjectPath,
                click.replaceHashWith,
              ),
            );
            return;
          }
          if (!searching && offHubClusterFoldCollapse(openClusterKey, key)) {
            event.preventDefault();
            if (
              titleTwinDedicatedCluster &&
              shouldNavigateToTitleTwinCluster(
                navCommittedPath,
                navigateHref,
                subjectPath,
              )
            ) {
              openClusterNavigateInSidebar(
                event,
                trackId,
                searching,
                patchFold,
                cluster,
                key,
                navigateHref,
                navCommittedPath,
                goToPath,
                onNavigate,
              );
              return;
            }
            const conceptGroupOnThisTopic =
              isConceptGroupSectionId(cluster.id) &&
              isActiveHref(navCommittedPath, conceptGroupTopicPath);
            if (conceptGroupOnThisTopic) {
              const hashFragment = `#${cluster.id}`;
              if (window.location.hash !== hashFragment) {
                replacePathHash(pathname, hashFragment);
              }
              return;
            }
            patchFold(trackId, { clusterKey: null });
            return;
          }
          openClusterNavigateInSidebar(
            event,
            trackId,
            searching,
            patchFold,
            cluster,
            key,
            navigateHref,
            navCommittedPath,
            goToPath,
            onNavigate,
          );
        }}
        data-search-hit={isHitCluster ? "true" : undefined}
        aria-current={active ? "location" : undefined}
        aria-expanded={clusterChevronDisplay}
        className={`${rowClassNested(
          navPathHighlightedForTrack(
            trackId,
            routeTrackId,
            isHitCluster ||
              active ||
              clusterFoldDrillHighlight ||
              clusterSubjectHubMobileHighlight ||
              clusterFoldOpen ||
              (stackPathPins &&
                (hubConceptActive || topicPathPinsRow || topicMatchesPath)),
            onPath,
            stackPathPins,
          ),
          pinPath,
          clusterNestIndent,
        )} ${NAV_ROW_GAP}`}
      >
        <RowTitle
          text={cluster.title}
          query={query}
          marker
          open={clusterChevronDisplay}
        />
        <span className="mt-0.5 shrink-0">
          <NavChevron open={clusterChevronDisplay} large />
        </span>
      </Link>
      <NavFold
        open={clusterOpen}
        keepMounted={pinMultiTopicChildList}
        instant={navFoldInstant(
          searching,
          stackPathPins,
          multiTopicCatalogCluster || pinMultiTopicChildList,
        )}
        unbox
      >
        {(() => {
          const multiTopicChildList =
            !hasNestedGroups && clusterHasMultiTopicChildren(cluster);
          const titleTwinFlatList =
            hasNestedGroups &&
            isTitleTwinDedicatedCluster(cluster) &&
            subjectSlug &&
            subjectClusters;
          const topicRows = titleTwinFlatList ? (
            titleTwinChildLinksForCluster(
              cluster,
              subjectSlug,
              subjectClusters,
            ).map((link, index) => (
              <TopicRow
                key={link.key}
                trackId={trackId}
                topic={navTopicStubForTitleTwinChild(link)}
                linkHref={link.href}
                navKind="topic"
                navId={link.key}
                {...nestedTopicRowProps(index, NAV_ROW_GAP)}
                nestIndentClass={NAV_CLUSTER_DEEPER_INDENT}
              />
            ))
          ) : hasNestedGroups ? (
            cluster.nestedClusters?.map((nested, nestedIndex) => (
              <ClusterRow
                key={`${cluster.id}:${nested.href}:${nestedIndex}`}
                trackId={trackId}
                trackHref={trackHref}
                subjectHref={subjectPath}
                subjectSlug={subjectSlug}
                subjectClusters={subjectClusters}
                cluster={nested}
                hubFoldExclusive={hubFoldExclusive}
                leafInSidebar={leafInSidebar}
                nestIndentClass={NAV_CLUSTER_DEEPER_INDENT}
              />
            ))
          ) : cluster.topics.length === 1 &&
            onlyTopic !== null &&
            (onlyTopic.concepts.length > 0 ||
              (onlyTopic.nestedTopics?.length ?? 0) > 0) ? (
            <ClusterSingleTopicConcepts
              key={cluster.id}
              trackId={trackId}
              cluster={cluster}
              topic={onlyTopic}
              clusterRowIndent={clusterNestIndent}
            />
          ) : (
            cluster.topics.map((topic) => (
              <TopicRow
                key={cluster.topics.length === 1 ? cluster.id : topic.slug}
                trackId={trackId}
                topic={topic}
                compact
                nestIndentClass={clusterChildTopicNestIndent(cluster)}
                navKind="topic"
                navId={topic.slug}
                clusterHubIndexTopic={navClusterHubIndexTopic(cluster, topic)}
              />
            ))
          );
          const body = <ul className="contents">{topicRows}</ul>;
          return multiTopicChildList || titleTwinFlatList ? (
            <div className={NAV_MULTI_TOPIC_CHILD_LIST_CLASS}>{body}</div>
          ) : (
            body
          );
        })()}
      </NavFold>
    </li>
  );
});

export const SectionRow = memo(function SectionRow({
  trackId,
  subjectHref: subjectPath,
  section,
  clusterLeafInSidebar = false,
}: {
  trackId: TrackId;
  subjectHref: string;
  section: NavSection;
  clusterLeafInSidebar?: boolean;
}) {
  const { query, pathname, searching, first, onNavigate } = useSidebarChrome();
  const { highlightPathname, stackPathPins, routeTrackId } =
    useSidebarHighlight();
  const { fold, patchFold } = useScopedSidebarFold();
  const { activeConceptId } = useSidebarActive();
  const collapsible =
    isNavSectionCollapsible(section) || section.clusters.length > 0;

  const key = sectionKey(subjectPath, section.id);
  const { sectionKey: openSectionKey } = fold(trackId);
  const onHub = isActiveHref(pathname, subjectPath);
  const hashMatchesSection = activeConceptId === section.id;
  const hasActiveChild = section.clusters.some(
    (cluster) =>
      activeConceptId === cluster.id ||
      clusterHasActiveConceptOnPath(
        cluster,
        activeConceptId,
        highlightPathname,
      ) ||
      cluster.topics.some((topic) =>
        navTopicTreeContainsHref(topic, highlightPathname),
      ),
  );
  const sectionOpen = isNavSectionOpen(
    section,
    subjectPath,
    openSectionKey,
    searching || hasActiveChild || hashMatchesSection,
  );
  const isHitSection =
    first?.pathname === subjectPath && first.hash === `#${section.id}`;
  const onPath = !searching && (hashMatchesSection || hasActiveChild);
  const pinPath = navPathPinnedForTrack(
    trackId,
    routeTrackId,
    onPath,
    hashMatchesSection,
    stackPathPins,
  );

  return (
    <li className="contents">
      <Link
        href={`${subjectPath}#${section.id}`}
        prefetch={false}
        scroll={false}
        data-nav="section"
        data-nav-id={section.id}
        data-nav-path={pinPath ? "true" : undefined}
        data-nav-pin={pinPath ? "section" : undefined}
        onClick={(event) => {
          pinNavForHref(
            event.currentTarget,
            pathname,
            `${subjectPath}#${section.id}`,
          );
          const closed = closedSectionKey(subjectPath, section.id);
          if (!searching && (onHub || hasActiveChild)) {
            event.preventDefault();
            const next = `#${section.id}`;
            const sameHash = onHub && window.location.hash === next;
            if (sameHash || hasActiveChild || hashMatchesSection) {
              const opening = !sectionOpen;
              patchFold(trackId, {
                sectionKey: sectionOpen ? closed : key,
                ...(opening ? { clusterKey: null } : {}),
              });
            } else {
              patchFold(trackId, { sectionKey: key, clusterKey: null });
            }
            if (onHub && !sameHash) {
              replacePathHash(pathname, next);
            }
            return;
          }
          patchFold(trackId, { sectionKey: key, clusterKey: null });
          queueHandbookNavigate(`${subjectPath}#${section.id}`);
          closeNavSoon(onNavigate, isNavSectionCollapsible(section));
        }}
        data-search-hit={isHitSection ? "true" : undefined}
        aria-expanded={sectionOpen}
        className={`${rowClassNested(
          navAncestorPathHighlightForTrack(
            trackId,
            routeTrackId,
            isHitSection ||
              hashMatchesSection ||
              hasActiveChild ||
              (!searching && sectionOpen),
            onPath,
            stackPathPins,
          ),
          pinPath,
          NAV_SUBJECT_CHILD_INDENT,
        )} ${NAV_ROW_GAP}`}
      >
        <RowTitle
          text={section.title}
          query={query}
          marker
          open={sectionOpen}
        />
        <span className="mt-0.5 shrink-0">
          <NavChevron open={sectionOpen} large />
        </span>
      </Link>
      <NavFold
        open={sectionOpen}
        instant={navFoldInstant(searching, stackPathPins)}
        unbox
      >
        <ul className="contents">
          <SectionClusterList
            flatNav={section.flatNav}
            clusterLeafInSidebar={clusterLeafInSidebar}
            trackId={trackId}
            subjectHref={subjectPath}
            clusters={section.clusters}
          />
        </ul>
      </NavFold>
    </li>
  );
});

function flatNavTopicRows(
  trackId: TrackId,
  subject: NavSubject,
  clusters: readonly NavCluster[],
): ReactElement[] {
  return clusters.flatMap((cluster) => {
    const nested = cluster.nestedClusters ?? [];
    if (nested.length > 0) {
      return nested.flatMap((section) => {
        const topic = section.topics[0];
        if (!topic) {
          return [];
        }
        return [
          <TopicRow
            key={`${cluster.id}:${section.id}`}
            trackId={trackId}
            topic={{ ...topic, title: section.title }}
            linkHref={section.href}
            compact
            navKind="topic"
            navId={section.id}
          />,
        ];
      });
    }
    return cluster.topics.map((topic) => {
      const hideTopicTitle = isRedundantSubjectTopicNavRow(
        subject.title,
        topic.title,
      );
      return (
        <TopicRow
          key={topic.slug}
          trackId={trackId}
          topic={topic}
          compact
          nestIndentClass={clusterChildTopicNestIndent(cluster)}
          hideTitle={hideTopicTitle}
          ancestorTitle={hideTopicTitle ? subject.title : undefined}
          navKind="topic"
          navId={topic.slug}
          clusterHubIndexTopic={navClusterHubIndexTopic(cluster, topic)}
        />
      );
    });
  });
}

export const SubjectRow = memo(function SubjectRow({
  trackId,
  group,
  subject,
}: {
  trackId: TrackId;
  group: NavGroup;
  subject: NavSubject;
}) {
  const sectionId = useSidebarFoldScope();
  const clusterLeafInSidebar = conspectClusterLeavesInSidebar(sectionId);
  const subjectNavHref = navSubjectNavigateHref(group, subject, sectionId);
  const nav = useNavRowSnapshot(trackId);
  const {
    highlightPathname,
    navCommittedPath,
    stackPathPins,
    routeTrackId,
    activeConceptId,
    searching,
    first,
    goToPath,
    onNavigate,
    query,
    trackFold: subjectFold,
    patchFold,
  } = nav;
  const { subjectHref: openSubjectHref } = subjectFold;
  const subjectOnPath = isOnSubjectPath(
    highlightPathname,
    subject,
    activeConceptId,
  );
  const active = isActiveHref(highlightPathname, subjectNavHref);
  const onSubjectHubPath = isActiveHref(navCommittedPath, subjectNavHref);
  const subjectForceClosed = isSubjectForceClosed(
    subject.href,
    openSubjectHref,
  );
  const pathMayExpandFold = navFoldExpandFromPath(
    stackPathPins,
    trackId,
    routeTrackId,
    highlightPathname,
    group.href,
  );
  const subjectOpenFromPath = pathMayExpandFold && subjectOnPath;
  const subjectOpen =
    searching ||
    (!subjectForceClosed &&
      (openSubjectHref === subject.href || subjectOpenFromPath));
  const isHitSubject = first?.pathname === subjectNavHref && first.hash === "";
  const onPath =
    !searching && isOnSubjectPath(highlightPathname, subject, activeConceptId);
  const pinPath = navPathPinnedForTrack(
    trackId,
    routeTrackId,
    onPath,
    active,
    stackPathPins,
  );
  const locale = localeFromPathname(navCommittedPath);
  const cautionTip = subjectCautionTooltip(locale, subject.slug);
  const hubFoldExclusive =
    subject.sections?.some((section) => isNavSectionCollapsible(section)) ??
    false;
  const subjectHasNavChildren =
    (subject.sections?.length ?? 0) > 0 ||
    (subject.clusters?.length ?? 0) > 0 ||
    Boolean(subject.flatNav);

  function sidebarClustersForSubject(clusters: readonly NavCluster[]) {
    const visibleClusters = subjectClustersForTitleTwinRollup(
      subject.slug,
      clusters,
    );
    if (!clusterLeafInSidebar) {
      return visibleClusters.map((cluster) => (
        <ClusterRow
          key={cluster.id}
          trackId={trackId}
          trackHref={group.href}
          subjectHref={subject.href}
          subjectSlug={subject.slug}
          subjectClusters={subject.clusters}
          cluster={cluster}
          hubFoldExclusive={hubFoldExclusive}
          leafInSidebar={clusterLeafInSidebar}
        />
      ));
    }
    return visibleClusters.flatMap((cluster) => {
      const onlyTopic = cluster.topics.length === 1 ? cluster.topics[0] : null;
      const titleTwinLoneTopic =
        onlyTopic !== null &&
        areRedundantNavTitles(cluster.title, onlyTopic.title) &&
        (onlyTopic.concepts.length > 0 ||
          (onlyTopic.nestedTopics?.length ?? 0) > 0) &&
        !(cluster.nestedClusters?.length ?? 0);
      const loneSubjectCluster =
        clusters.length === 1 && cluster.topics.length === 1;
      if (
        (areRedundantNavTitles(cluster.title, subject.title) ||
          (titleTwinLoneTopic && loneSubjectCluster)) &&
        cluster.topics.length > 0
      ) {
        return cluster.topics.map((topic) => {
          const hideTopicTitle = isRedundantSubjectTopicNavRow(
            subject.title,
            topic.title,
          );
          return (
            <TopicRow
              key={topic.slug}
              trackId={trackId}
              topic={topic}
              compact
              hideTitle={hideTopicTitle}
              ancestorTitle={hideTopicTitle ? subject.title : undefined}
              navKind="topic"
              navId={topic.slug}
            />
          );
        });
      }
      if (
        conspectClusterExpandsInSidebar(cluster) &&
        (cluster.topics.length > 0 || (cluster.nestedClusters?.length ?? 0) > 0)
      ) {
        return [
          <ClusterRow
            key={cluster.id}
            trackId={trackId}
            trackHref={group.href}
            subjectHref={subject.href}
            cluster={cluster}
            hubFoldExclusive={hubFoldExclusive}
            leafInSidebar={false}
          />,
        ];
      }
      return [
        <ClusterRow
          key={cluster.id}
          trackId={trackId}
          trackHref={group.href}
          subjectHref={subject.href}
          cluster={cluster}
          hubFoldExclusive={hubFoldExclusive}
          leafInSidebar={clusterLeafInSidebar}
        />,
      ];
    });
  }

  return (
    <li className="contents">
      <Link
        href={subjectNavHref}
        prefetch={false}
        data-nav="subject"
        data-nav-id={subject.slug}
        data-nav-path={pinPath ? "true" : undefined}
        onClick={(event) => {
          event.preventDefault();
          const closedKey = closedSubjectKey(subject.href);
          const hubHash = hashIdFrom(
            typeof window !== "undefined" ? window.location.hash : "",
          );

          if (subjectOpen && !searching) {
            const childFoldsOpen =
              subjectFold.clusterKey !== null ||
              subjectFold.sectionKey !== null ||
              subjectFold.topicHref !== null;
            const onDeeperTopicUnderSubject =
              isOnSubjectPath(navCommittedPath, subject, activeConceptId) &&
              !onSubjectHubPath;

            if (onDeeperTopicUnderSubject || hubHash.length > 0) {
              pinNavForHref(
                event.currentTarget,
                navCommittedPath,
                subjectNavHref,
              );
              patchFold(trackId, {
                subjectHref: subject.href,
                clusterKey: null,
                sectionKey: null,
                topicHref: null,
              });
              navigateHandbook(subjectNavHref, navCommittedPath, goToPath);
              closeNavSoon(onNavigate, subjectHasNavChildren);
              return;
            }

            if (childFoldsOpen) {
              pinNavElement(event.currentTarget, {
                hold: false,
                scrollIntoView: false,
              });
              patchFold(trackId, {
                subjectHref: subject.href,
                clusterKey: null,
                sectionKey: null,
                topicHref: null,
              });
              navigateHandbook(subjectNavHref, navCommittedPath, goToPath);
              return;
            }

            pinNavElement(event.currentTarget, {
              hold: false,
              scrollIntoView: false,
            });
            patchFold(trackId, {
              subjectHref: closedKey,
              clusterKey: null,
              sectionKey: null,
              topicHref: null,
            });
            return;
          }

          pinNavForHref(event.currentTarget, navCommittedPath, subjectNavHref);
          if (!searching) {
            patchFold(trackId, {
              subjectHref: subject.href,
              clusterKey: null,
              sectionKey: null,
              topicHref: null,
            });
          }
          if (!onSubjectHubPath) {
            navigateHandbook(subjectNavHref, navCommittedPath, goToPath);
            closeNavSoon(onNavigate, subjectHasNavChildren);
          }
        }}
        data-search-hit={isHitSubject ? "true" : undefined}
        aria-current={active ? "page" : undefined}
        aria-expanded={subjectOpen}
        className={`${rowClass(
          navTrackSubjectPathHighlightForTrack(
            trackId,
            routeTrackId,
            isHitSubject ||
              active ||
              (pathMayExpandFold && subjectOnPath) ||
              (!searching && openSubjectHref === subject.href),
            onPath,
            stackPathPins,
          ),
          pinPath,
        )} ${NAV_ROW_GAP}`}
      >
        <RowTitle text={subject.title} query={query} />
        {cautionTip ? (
          <NavCautionBadge
            label={subjectCautionLabel(locale)}
            tip={cautionTip}
          />
        ) : null}
        <NavChevron open={subjectOpen} large />
      </Link>
      <NavFold
        open={subjectOpen}
        instant={navFoldInstant(searching, stackPathPins)}
        unbox
      >
        <ul className="contents">
          {stackPathPins ? <NavGuide level="subject" /> : null}
          {subject.sections?.length ? (
            <>
              {sidebarClustersForSubject(subject.clusters)}
              {subject.sections.map((section) => (
                <SectionRow
                  key={section.id}
                  trackId={trackId}
                  subjectHref={subject.href}
                  section={section}
                  clusterLeafInSidebar={clusterLeafInSidebar}
                />
              ))}
              {subject.clustersAfterSections?.map((cluster) => (
                <ClusterRow
                  key={cluster.id}
                  trackId={trackId}
                  trackHref={group.href}
                  subjectHref={subject.href}
                  cluster={cluster}
                  hubFoldExclusive={hubFoldExclusive}
                  leafInSidebar={clusterLeafInSidebar}
                />
              ))}
            </>
          ) : subject.flatNav ? (
            flatNavTopicRows(trackId, subject, subject.clusters)
          ) : (
            sidebarClustersForSubject(subject.clusters)
          )}
        </ul>
      </NavFold>
    </li>
  );
});
