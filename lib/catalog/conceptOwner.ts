import { TOPICS } from "./index";

function topicBySlug(slug: string) {
  return TOPICS.find((topic) => topic.slug === slug);
}

function isTasksCluster(clusterId: string): boolean {
  return clusterId === "tasks" || clusterId.endsWith("-tasks");
}

function isInterviewCluster(clusterId: string): boolean {
  return clusterId === "interview" || clusterId.endsWith("-interview");
}

/** Task concepts on mirrored interview/tasks topics resolve to the tasks cluster. */
export function conceptPrefersTasksCluster(conceptId: string): boolean {
  return /^task-\d+/.test(conceptId);
}

export function pickCanonicalConceptOwnerTopicSlug(
  conceptId: string,
  ownerSlugs: readonly string[],
): string | null {
  if (ownerSlugs.length === 0) {
    return null;
  }
  if (ownerSlugs.length === 1) {
    return ownerSlugs[0] ?? null;
  }
  const preferTasks = conceptPrefersTasksCluster(conceptId);
  const matching = ownerSlugs.filter((slug) => {
    const topic = topicBySlug(slug);
    if (!topic?.grouping) {
      return false;
    }
    const cluster = topic.grouping.cluster;
    return preferTasks ? isTasksCluster(cluster) : isInterviewCluster(cluster);
  });
  if (matching.length === 1) {
    return matching[0] ?? null;
  }
  return null;
}
