import assert from "node:assert/strict";
import test from "node:test";
import {
  clusterHubIndexTopic,
  isTitleTwinDedicatedCluster,
} from "./titleTwinClusterNavigate";
import { handbookNavSections } from "./handbook";
import { allNavGroups } from "./sections";

type HubAliasPair = {
  readonly track: string;
  readonly subject: string;
  readonly clusterId: string;
  readonly clusterTitle: string;
  readonly topicSlug: string;
  readonly topicTitle: string;
  readonly topicHref: string;
};

function collectHubAliasPairs(): HubAliasPair[] {
  const out: HubAliasPair[] = [];
  const sections = handbookNavSections("en");
  for (const group of allNavGroups(sections)) {
    for (const entry of group.entries) {
      if (entry.kind !== "subject") {
        continue;
      }
      for (const cluster of entry.subject.clusters) {
        for (const topic of cluster.topics) {
          if (!clusterHubIndexTopic(cluster, topic)) {
            continue;
          }
          out.push({
            track: group.id,
            subject: entry.subject.slug,
            clusterId: cluster.id,
            clusterTitle: cluster.title,
            topicSlug: topic.slug,
            topicTitle: topic.title,
            topicHref: topic.href,
          });
        }
      }
    }
  }
  return out;
}

test("inventory nav hub-alias clusters (topic title differs from cluster)", () => {
  const pairs = collectHubAliasPairs();
  assert.ok(pairs.length >= 5, `expected hub-alias rows in nav, got ${pairs.length}`);
  for (const pair of pairs) {
    assert.notEqual(
      pair.topicTitle,
      pair.clusterTitle,
      `${pair.track}/${pair.subject}/${pair.clusterId}`,
    );
  }
});

test("title-twin dedicated clusters are not hub-index pairs", () => {
  const sections = handbookNavSections("en");
  for (const group of allNavGroups(sections)) {
    for (const entry of group.entries) {
      if (entry.kind !== "subject") {
        continue;
      }
      for (const cluster of entry.subject.clusters) {
        if (!isTitleTwinDedicatedCluster(cluster)) {
          continue;
        }
        for (const topic of cluster.topics) {
          assert.equal(
            clusterHubIndexTopic(cluster, topic),
            false,
            `${group.id}/${entry.subject.slug}/${cluster.id}: title-twin must not use hub-index topic URL`,
          );
        }
      }
    }
  }
});