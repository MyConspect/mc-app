import { isActiveHref } from "@/components/nav/utils/location/active";
import { isConceptGroupSectionId } from "./conceptGroupSection";
import type { NavCluster } from "./types";
import { navTopicTreeContainsHref } from "./topicTree";
import { multiTopicClusterDrillHref } from "./titleTwinClusterNavigate";

/**
 * Subject-hub cluster rows (catalog clusters, not `#concept-group-*` leaves).
 * Used for toggle state — concept-group sections follow topic-page rules instead.
 */
export function clusterFoldOpenForClusterRow(
  openClusterKey: string | null,
  foldKey: string,
  clusterDomId: string,
): boolean {
  return openClusterKey === foldKey && !isConceptGroupSectionId(clusterDomId);
}

export type SidebarClusterFoldClick = {
  readonly clusterKey: string | null;
  readonly closing: boolean;
  /**
   * `""` clears the hash; `"#id"` sets it; `null` leaves the hash unchanged.
   */
  readonly replaceHashWith: string | null;
};

export type SubjectHubClusterFoldOptions = {
  /** CS-style hub section with inline concepts under the cluster row. */
  readonly hubSectionConceptsMode?: boolean;
  readonly sectionConceptsOpen?: boolean;
  /** Hash or child selection already shows the row expanded — used when `clusterKey` lags URL sync. */
  readonly foldVisuallyOpen?: boolean;
};

/** Expandable cluster row on a subject hub (`pathname === subjectPath`). */
export function subjectHubClusterFoldClick(
  openClusterKey: string | null,
  foldKey: string,
  clusterDomId: string,
  hashFragment: string,
  sameHash: boolean,
  _active: boolean,
  options: SubjectHubClusterFoldOptions = {},
): SidebarClusterFoldClick {
  /** Markdown `##` groups on a subject hub: sidebar fold only — no hub hash jump. */
  if (isConceptGroupSectionId(clusterDomId)) {
    const foldOpen = options.foldVisuallyOpen ?? openClusterKey === foldKey;
    const closing = foldOpen;
    return {
      clusterKey: closing ? null : foldKey,
      closing,
      replaceHashWith: null,
    };
  }
  const foldOpen =
    options.foldVisuallyOpen ??
    clusterFoldOpenForClusterRow(openClusterKey, foldKey, clusterDomId);
  const closing = foldOpen;

  let replaceHashWith: string | null = null;
  if (closing) {
    replaceHashWith = "";
  } else if (!sameHash) {
    replaceHashWith = hashFragment;
  }

  return {
    clusterKey: closing ? null : foldKey,
    closing,
    replaceHashWith,
  };
}

/** Cluster / concept-group row on a topic URL (not the subject hub). */
export function topicPageClusterFoldClick(
  openClusterKey: string | null,
  foldKey: string,
  hashFragment: string,
  sameHash: boolean,
  _active: boolean,
  foldVisuallyOpen?: boolean,
): SidebarClusterFoldClick {
  const foldOpen = foldVisuallyOpen ?? openClusterKey === foldKey;
  const closing = foldOpen;

  let replaceHashWith: string | null = null;
  if (closing) {
    replaceHashWith = "";
  } else if (!sameHash) {
    replaceHashWith = hashFragment;
  }

  return {
    clusterKey: closing ? null : foldKey,
    closing,
    replaceHashWith,
  };
}

/**
 * Markdown `##` group on a topic URL — sync main hash even when the sidebar
 * fold is already open from a parent cluster.
 */
export function topicPageConceptGroupClick(
  openClusterKey: string | null,
  foldKey: string,
  hashFragment: string,
  sameHash: boolean,
  groupHashActive: boolean,
  foldVisuallyOpen?: boolean,
): SidebarClusterFoldClick {
  if (!groupHashActive && !sameHash) {
    return {
      clusterKey: foldKey,
      closing: false,
      replaceHashWith: hashFragment,
    };
  }
  return topicPageClusterFoldClick(
    openClusterKey,
    foldKey,
    hashFragment,
    sameHash,
    groupHashActive,
    foldVisuallyOpen,
  );
}

/** Leaf cluster row when navigation would leave the current subject context. */
export function offHubClusterFoldCollapse(
  openClusterKey: string | null,
  foldKey: string,
): boolean {
  return openClusterKey === foldKey;
}

/** Topic concept accordion — `topicHref` in scoped fold state (Conspect + Interviews). */
export function topicConceptFoldClick(
  openTopicHref: string | null,
  topicHref: string,
  foldVisuallyOpen?: boolean,
): { readonly topicHref: string | null; readonly closing: boolean } {
  const foldOpen = foldVisuallyOpen ?? openTopicHref === topicHref;
  return {
    topicHref: foldOpen ? null : topicHref,
    closing: foldOpen,
  };
}

/** Catalog cluster row behaves like “on topic page” (fold toggle), not hub navigation. */
export function clusterRowOnCatalogTopicPage(
  cluster: NavCluster,
  navCommittedPath: string,
  clusterTargetPath: string,
): boolean {
  if (isConceptGroupSectionId(cluster.id)) {
    return false;
  }
  if (isActiveHref(navCommittedPath, clusterTargetPath)) {
    return true;
  }
  if (cluster.topics.length > 1) {
    return isActiveHref(navCommittedPath, multiTopicClusterDrillHref(cluster));
  }
  return cluster.topics.some((topic) =>
    navTopicTreeContainsHref(topic, navCommittedPath),
  );
}

/**
 * Hub cluster hashes (`#nosql`) apply on the subject path only — not on dedicated
 * topic URLs such as `/databases/nosql`.
 */
export function sidebarClusterFoldHashOnClick(
  navCommittedPath: string,
  subjectPath: string,
  replaceHashWith: string | null,
): string | null {
  if (replaceHashWith === null) {
    return null;
  }
  if (isActiveHref(navCommittedPath, subjectPath)) {
    return replaceHashWith;
  }
  if (replaceHashWith === "") {
    return "";
  }
  return null;
}

/** Topic URL matches cluster row — expand children only when fold state is set. */
export function topicPageClusterFoldExpanded(
  topicPathOpensCluster: boolean,
  clusterFoldOpen: boolean,
  nestedClusterFoldOpen: boolean,
): boolean {
  return topicPathOpensCluster && (clusterFoldOpen || nestedClusterFoldOpen);
}

/** Persisted sidebar fold keys — used for catalog cluster row chevron toggles. */
export function persistedClusterFoldOpen(
  clusterFoldOpen: boolean,
  nestedClusterFoldOpen: boolean,
): boolean {
  return clusterFoldOpen || nestedClusterFoldOpen;
}

/** Persisted + hash cluster toggle — omit path-derived “looks open” (e.g. `topicMatchesPath`). */
export function clusterRowToggleOpen(
  openClusterKey: string | null,
  foldKey: string,
  options: {
    readonly active: boolean;
    readonly hubConceptActive: boolean;
    readonly nestedClusterFoldOpen: boolean;
    readonly clusterDomId: string;
  },
): boolean {
  const { active, hubConceptActive, nestedClusterFoldOpen, clusterDomId } =
    options;
  if (openClusterKey === foldKey) {
    return true;
  }
  if (isConceptGroupSectionId(clusterDomId)) {
    return active || hubConceptActive;
  }
  return active || hubConceptActive || nestedClusterFoldOpen;
}
