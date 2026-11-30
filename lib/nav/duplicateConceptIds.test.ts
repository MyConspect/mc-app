import assert from "node:assert/strict";
import { test } from "node:test";
import { handbookNavSections } from "./handbook";
import type { NavCluster, NavTopic } from "./types";

function walkTopics(
  cluster: NavCluster,
  visit: (clusterId: string, topic: NavTopic) => void,
): void {
  for (const topic of cluster.topics) {
    visit(cluster.id, topic);
  }
  for (const nested of cluster.nestedClusters ?? []) {
    walkTopics(nested, visit);
  }
}

test("catalog has duplicate concept ids — sidebar must scope by topic URL", () => {
  const byId = new Map<string, Set<string>>();
  for (const section of handbookNavSections("en")) {
    for (const group of section.groups) {
      for (const entry of group.entries) {
        const clusters =
          entry.kind === "subject"
            ? [
                ...entry.subject.clusters,
                ...(entry.subject.sections?.flatMap((s) => s.clusters) ?? []),
                ...(entry.subject.clustersAfterSections ?? []),
              ]
            : entry.kind === "cluster"
              ? [entry.cluster]
              : [];
        for (const cluster of clusters) {
          walkTopics(cluster, (clusterId, topic) => {
            const topicPath = topic.href.split("#")[0] ?? topic.href;
            for (const concept of topic.concepts) {
              const paths = byId.get(concept.id) ?? new Set<string>();
              paths.add(`${clusterId}@${topicPath}`);
              byId.set(concept.id, paths);
            }
          });
        }
      }
    }
  }
  const dupes = [...byId.entries()].filter(([, paths]) => paths.size > 1);
  assert.ok(
    dupes.length > 0,
    "expected at least one duplicate id (regression guard for path scoping)",
  );
  assert.ok(
    dupes.some(([id]) => id === "acid" || id === "cap-theorem"),
    "known duplicate ids acid and cap-theorem should exist in nav",
  );
});
