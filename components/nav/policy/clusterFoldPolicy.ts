import { isConceptGroupSectionId } from "@/lib/nav/conceptGroupSection";

export type ClusterFoldExpandInput = {
  searching: boolean;
  clusterFoldOpen: boolean;
  pathMayExpandClusterFold: boolean;
  active: boolean;
  nestedClusterFoldOpen: boolean;
  topicPageClusterUserOpen: boolean;
  clusterId: string;
  hashMatchesCluster: boolean;
  hubConceptActive: boolean;
  hubFoldExclusive: boolean;
  openClusterKey: string | null;
  clusterKey: string;
};

/** Whether the cluster `NavFold` body is expanded (not row chrome alone). */
export function clusterNavFoldExpanded(input: ClusterFoldExpandInput): boolean {
  if (input.searching) {
    return true;
  }
  if (input.clusterFoldOpen) {
    return true;
  }
  if (!input.pathMayExpandClusterFold) {
    return false;
  }
  return (
    input.active ||
    input.nestedClusterFoldOpen ||
    input.topicPageClusterUserOpen ||
    (isConceptGroupSectionId(input.clusterId) &&
      (input.hashMatchesCluster || input.hubConceptActive)) ||
    (!input.searching &&
      input.hubConceptActive &&
      (!input.hubFoldExclusive ||
        input.openClusterKey === null ||
        input.openClusterKey === input.clusterKey))
  );
}

export function clusterNavFoldOpen(
  pinMultiTopicChildList: boolean,
  foldExpanded: boolean,
): boolean {
  return pinMultiTopicChildList ? true : foldExpanded;
}

export function clusterChevronDisplayOpen(
  pinMultiTopicChildList: boolean,
  clusterOpen: boolean,
  foldExpanded: boolean,
): boolean {
  return pinMultiTopicChildList && clusterOpen ? true : foldExpanded;
}

/** Yellow drill pill on cluster row (not URL leaf active). */
export function clusterFoldDrillHighlighted(input: {
  searching: boolean;
  clusterOpen: boolean;
  onHub: boolean;
  clusterFoldOpen: boolean;
  hashMatchesCluster: boolean;
  topicMatchesPath: boolean;
  active: boolean;
  hubConceptActive: boolean;
  nestedClusterFoldOpen: boolean;
  topicPageClusterUserOpen: boolean;
  clusterIsConceptGroupSection: boolean;
}): boolean {
  if (input.searching || !input.clusterOpen) {
    return false;
  }
  const onPath =
    input.topicMatchesPath ||
    input.active ||
    input.hubConceptActive ||
    input.nestedClusterFoldOpen ||
    input.topicPageClusterUserOpen ||
    (input.onHub && (input.clusterFoldOpen || input.hashMatchesCluster));
  if (!onPath) {
    return false;
  }
  return (
    !input.clusterIsConceptGroupSection || input.hashMatchesCluster
  );
}