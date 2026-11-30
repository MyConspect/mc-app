import assert from "node:assert/strict";
import test from "node:test";
import {
  getCluster,
  getSubject,
  getTopic,
  multiTopicClusterIndexTopic,
} from "@/lib/catalog";
import { conceptsForConspectTopic } from "@/lib/nav/navUtils";
import { loadTopicOutline } from "@/lib/parse";
import { resolveTopicLeafLayout } from "./resolveTopicLeafLayout";

test("resolveTopicLeafLayout: NoSQL multi-topic index uses topic-cards", () => {
  const subject = getSubject("databases", "database");
  assert.ok(subject);
  const cluster = getCluster(subject, "nosql");
  assert.ok(cluster);
  const indexTopic = multiTopicClusterIndexTopic(subject, cluster);
  assert.ok(indexTopic);
  const outline = loadTopicOutline(indexTopic, "en");
  const pageConcepts = conceptsForConspectTopic(indexTopic, outline);

  const layout = resolveTopicLeafLayout({
    locale: "en",
    trackId: "databases",
    topic: indexTopic,
    parsedTitle: indexTopic.title,
    pageConcepts,
    pathConceptId: "",
    hasGroupedHubConcepts: false,
  });

  assert.equal(layout.mode, "cluster-index");
  if (layout.mode !== "cluster-index") {
    return;
  }
  assert.equal(layout.shallowKind, "topic-cards");
  assert.ok(layout.shallowItems.length > 0);
  assert.equal(layout.catalogCluster.id, "nosql");
});

test("resolveTopicLeafLayout: grouped multi-topic index uses group-headings", () => {
  const subject = getSubject("frontend", "html");
  assert.ok(subject);
  const cluster = getCluster(subject, "document");
  assert.ok(cluster);
  const indexTopic = multiTopicClusterIndexTopic(subject, cluster);
  assert.ok(indexTopic);
  const outline = loadTopicOutline(indexTopic, "en");
  const pageConcepts = conceptsForConspectTopic(indexTopic, outline);
  assert.ok(pageConcepts.some((concept) => Boolean(concept.group)));

  const layout = resolveTopicLeafLayout({
    locale: "en",
    trackId: "frontend",
    topic: indexTopic,
    parsedTitle: indexTopic.title,
    pageConcepts,
    pathConceptId: "",
    hasGroupedHubConcepts: false,
  });

  assert.equal(layout.mode, "cluster-index");
  if (layout.mode !== "cluster-index") {
    return;
  }
  assert.equal(layout.shallowKind, "group-headings");
  assert.ok(layout.shallowItems.length > 0);
});

test("resolveTopicLeafLayout: ordinary topic leaf uses concept-list", () => {
  const topic = getTopic("backend", "nodejs-core");
  assert.ok(topic);
  const outline = loadTopicOutline(topic, "en");
  const pageConcepts = conceptsForConspectTopic(topic, outline);

  const layout = resolveTopicLeafLayout({
    locale: "en",
    trackId: "backend",
    topic,
    parsedTitle: topic.title,
    pageConcepts,
    pathConceptId: "some-concept",
    hasGroupedHubConcepts: false,
  });

  assert.equal(layout.mode, "concept-list");
  if (layout.mode !== "concept-list") {
    return;
  }
  assert.equal(layout.pathConceptId, "some-concept");
  assert.equal(layout.interviewAccordionIndex, false);
});

test("resolveTopicLeafLayout: hasGroupedHubConcepts enables grouped theory layout", () => {
  const topic = getTopic("backend", "nodejs-core");
  assert.ok(topic);
  const outline = loadTopicOutline(topic, "en");
  const flatConcepts = conceptsForConspectTopic(topic, outline);

  const layout = resolveTopicLeafLayout({
    locale: "en",
    trackId: "backend",
    topic,
    parsedTitle: topic.title,
    pageConcepts: flatConcepts,
    pathConceptId: "",
    hasGroupedHubConcepts: true,
  });

  if (layout.mode === "concept-list") {
    assert.equal(layout.groupInterviewSections, true);
  }
});
