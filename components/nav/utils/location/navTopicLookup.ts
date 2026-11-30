import type { NavGroup, NavTopic } from "@/lib/nav";
import { navSubjectClusters } from "@/lib/nav/subjectClusters";
import { navTopicTrailAtPath } from "@/lib/nav/topicTree";
import { isActiveHref } from "./active";
import { clusterNavTopicRoots } from "./shared";

export function findNavTopicBySlug(
  groups: readonly NavGroup[],
  slug: string,
): NavTopic | undefined {
  for (const group of groups) {
    for (const entry of group.entries) {
      if (entry.kind !== "subject") {
        continue;
      }
      for (const cluster of navSubjectClusters(entry.subject)) {
        for (const root of clusterNavTopicRoots(cluster)) {
          const visit = (topic: NavTopic): NavTopic | undefined => {
            if (topic.slug === slug) {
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
          const hit = visit(root);
          if (hit) {
            return hit;
          }
        }
      }
    }
  }
  return undefined;
}

export function findNavTopicOnPath(
  groups: readonly NavGroup[],
  pathname: string,
): NavTopic | undefined {
  for (const group of groups) {
    for (const entry of group.entries) {
      if (entry.kind !== "subject") {
        continue;
      }
      for (const cluster of navSubjectClusters(entry.subject)) {
        for (const root of clusterNavTopicRoots(cluster)) {
          const visitExact = (topic: NavTopic): NavTopic | undefined => {
            if (isActiveHref(pathname, topic.href)) {
              return topic;
            }
            for (const nested of topic.nestedTopics ?? []) {
              const hit = visitExact(nested);
              if (hit) {
                return hit;
              }
            }
            return undefined;
          };
          const exact = visitExact(root);
          if (exact) {
            return exact;
          }
        }
        for (const root of clusterNavTopicRoots(cluster)) {
          const trail = navTopicTrailAtPath(root, pathname);
          if (trail?.length) {
            return trail[trail.length - 1];
          }
        }
      }
    }
  }
  return undefined;
}