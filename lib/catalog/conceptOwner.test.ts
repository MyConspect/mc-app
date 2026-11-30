import assert from "node:assert/strict";
import test from "node:test";
import {
  conceptPrefersTasksCluster,
  pickCanonicalConceptOwnerTopicSlug,
} from "./conceptOwner";

test("conceptPrefersTasksCluster matches task-N ids", () => {
  assert.equal(conceptPrefersTasksCluster("task-1-design-url-shortener"), true);
  assert.equal(conceptPrefersTasksCluster("overview"), false);
});

test("pickCanonicalConceptOwnerTopicSlug prefers tasks mirror for task concepts", () => {
  const slug = pickCanonicalConceptOwnerTopicSlug(
    "task-1-design-url-shortener",
    ["sd-interview", "sd-interview-tasks"],
  );
  assert.equal(slug, "sd-interview-tasks");
});

test("pickCanonicalConceptOwnerTopicSlug prefers interview topic for Q&A concepts", () => {
  const slug = pickCanonicalConceptOwnerTopicSlug("some-question", [
    "sd-interview",
    "sd-interview-tasks",
  ]);
  assert.equal(slug, "sd-interview");
});
