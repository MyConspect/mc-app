/**
 * Title-twin subject hubs: some dedicated topic clusters render as list rows under
 * the previous cluster heading (Node.js Core lists Modules before HTTP).
 */
const ROLLUP_BY_SUBJECT: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
  nodejs: {
    core: ["modules"],
  },
};

export function clusterIdsRolledUnderTitleTwinParent(
  subjectSlug: string,
  parentClusterId: string,
): readonly string[] {
  return ROLLUP_BY_SUBJECT[subjectSlug]?.[parentClusterId] ?? [];
}

export function clusterIdRolledIntoTitleTwinParent(
  subjectSlug: string,
  clusterId: string,
): string | undefined {
  for (const [parent, children] of Object.entries(
    ROLLUP_BY_SUBJECT[subjectSlug] ?? {},
  )) {
    if (children.includes(clusterId)) {
      return parent;
    }
  }
  return undefined;
}

export function subjectClustersForTitleTwinRollup<T extends { id: string }>(
  subjectSlug: string,
  clusters: readonly T[],
): readonly T[] {
  const hidden = new Set<string>();
  for (const cluster of clusters) {
    for (const childId of clusterIdsRolledUnderTitleTwinParent(
      subjectSlug,
      cluster.id,
    )) {
      hidden.add(childId);
    }
  }
  return clusters.filter((cluster) => !hidden.has(cluster.id));
}