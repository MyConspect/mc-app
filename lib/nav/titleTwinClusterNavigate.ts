import { handbookLogicalPathname } from "@/lib/i18n/sectionPaths";
import { isConceptGroupSectionId } from "./conceptGroupSection";
import { sameTitle } from "./navUtils";
import type { NavCluster, NavTopic } from "./types";
import { splitHref } from "./search";

function navPathsEqual(pathname: string, href: string): boolean {
  return handbookLogicalPathname(pathname) === handbookLogicalPathname(href);
}

export function titleTwinClusterTargetPath(
  navigateHref: string,
  subjectPath: string,
): string {
  return splitHref(navigateHref).pathname || subjectPath;
}

export function isTitleTwinDedicatedCluster(cluster: NavCluster): boolean {
  return (
    (cluster.nestedClusters?.length ?? 0) > 0 &&
    !isConceptGroupSectionId(cluster.id)
  );
}

/**
 * Multi-topic cluster index route whose nav label differs from the cluster row
 * (e.g. NoSQL cluster → Intro topic at `/databases/nosql`, or Architecture at
 * `…/architecture`). When cluster and index topic share a title (React Ecosystem),
 * the index topic is a normal leaf — not a hub alias.
 */
export function clusterHubIndexTopic(
  cluster: NavCluster,
  topic: NavTopic,
): boolean {
  if (cluster.topics.length <= 1) {
    return false;
  }
  if (sameTitle(cluster.title, topic.title)) {
    return false;
  }
  const { pathname: clusterPathRaw, hash: clusterHash } = splitHref(
    cluster.href,
  );
  const topicPath = handbookLogicalPathname(
    splitHref(topic.href).pathname || topic.href,
  );
  const clusterPath = handbookLogicalPathname(clusterPathRaw || cluster.href);
  if (topicPath === clusterPath) {
    return true;
  }
  const hashId = clusterHash.replace(/^#/, "");
  if (hashId.length > 0 && hashId === cluster.id) {
    const segments = topicPath.split("/").filter(Boolean);
    return segments[segments.length - 1] === cluster.id;
  }
  return false;
}

/** Prefer the index topic URL over subject-hub `#cluster` for multi-topic hash hubs. */
export function multiTopicClusterDrillHref(cluster: NavCluster): string {
  const index = cluster.topics.find((topic) =>
    clusterHubIndexTopic(cluster, topic),
  );
  return index?.href ?? cluster.href;
}

/** Title-twin cluster rows (CSS Core, Node.js Core) must route to the topic URL, not hub `#cluster` hash. */
export function shouldNavigateToTitleTwinCluster(
  committedPath: string,
  navigateHref: string,
  subjectPath: string,
): boolean {
  return !navPathsEqual(
    committedPath,
    titleTwinClusterTargetPath(navigateHref, subjectPath),
  );
}
