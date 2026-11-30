import assert from "node:assert/strict";
import test from "node:test";
import {
  getCluster,
  getSubject,
  multiTopicClusterIndexTopic,
  subjectsForTrack,
  topicsForCluster,
  TRACK_IDS,
} from "@/lib/catalog";
import { conceptsForConspectTopic } from "@/lib/nav/navUtils";
import { loadTopicOutline } from "@/lib/parse";
import { clusterTopicBrowseCards } from "./index";

test("every multi-topic cluster hub index has groups or child topic cards", () => {
  const gaps: string[] = [];
  for (const track of TRACK_IDS) {
    for (const subject of subjectsForTrack(track)) {
      for (const cluster of subject.clusters) {
        if (topicsForCluster(subject, cluster.id).length <= 1) {
          continue;
        }
        const indexTopic = multiTopicClusterIndexTopic(subject, cluster);
        if (!indexTopic) {
          continue;
        }
        const outline = loadTopicOutline(indexTopic, "en");
        const concepts = conceptsForConspectTopic(indexTopic, outline);
        const hasGroups = concepts.some((concept) => Boolean(concept.group));
        const cards = clusterTopicBrowseCards(subject, cluster);
        if (!hasGroups && cards.length === 0) {
          gaps.push(`${track}/${subject.slug}/${cluster.id}`);
        }
      }
    }
  }
  assert.deepEqual(gaps, [], gaps.join("\n"));
});
