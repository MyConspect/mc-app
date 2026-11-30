import assert from "node:assert/strict";
import test from "node:test";
import { resolveConceptOnFlatTopicSegment } from "./resolveConceptRoute";
import {
  flatConceptRouteParams,
  groupedConceptRouteParams,
  subjectHubShorthandConceptRouteParams,
  topicPathSegments,
} from "./conceptRouteParams";
import { resolveConceptOnSubjectHubShorthand } from "./resolveConceptRoute";

test("topicPathSegments strips locale from nav hrefs", () => {
  assert.deepEqual(topicPathSegments("/en/computer-science/intro"), [
    "computer-science",
    "intro",
  ]);
  assert.deepEqual(topicPathSegments("/en/conspect/backend/nodejs/core"), [
    "backend",
    "nodejs",
    "core",
  ]);
});

test("flatConceptRouteParams includes computer-science intro programming", () => {
  const flat = flatConceptRouteParams();
  assert.ok(flat.length > 0);
  const gold = flat.find(
    (param) =>
      param.track === "computer-science" &&
      param.slug === "intro" &&
      param.concept === "programming",
  );
  assert.ok(gold, "missing static param for CS intro programming");
  assert.ok(
    !flat.some((param) => param.track === ("en" as (typeof param)["track"])),
    "locale must not appear as track id",
  );
});

test("flat static params align with runtime concept resolve for CS intro", async () => {
  const runtime = await resolveConceptOnFlatTopicSegment(
    "computer-science",
    "intro",
    "programming",
    "en",
  );
  assert.deepEqual(runtime, {
    topicSlug: "computer-science",
    conceptId: "programming",
  });
  const flat = flatConceptRouteParams();
  assert.ok(
    flat.some(
      (param) =>
        param.track === "computer-science" &&
        param.slug === "intro" &&
        param.concept === runtime!.conceptId,
    ),
  );
});

test("subject hub shorthand includes data-structures array", () => {
  const params = subjectHubShorthandConceptRouteParams();
  assert.ok(
    params.some(
      (param) =>
        param.track === "computer-science" &&
        param.slug === "data-structures" &&
        param.concept === "array",
    ),
  );
});

test("subject hub shorthand includes system design task-1", () => {
  const params = subjectHubShorthandConceptRouteParams();
  assert.ok(
    params.some(
      (param) =>
        param.track === "computer-science" &&
        param.slug === "system-design" &&
        param.concept === "task-1-design-url-shortener",
    ),
  );
});

test("subject hub shorthand resolves array to the linear topic", async () => {
  const resolved = await resolveConceptOnSubjectHubShorthand(
    "computer-science",
    "data-structures",
    "array",
    "en",
  );
  assert.deepEqual(resolved, {
    topicSlug: "data-structures-linear",
    conceptId: "array",
  });
});

test("groupedConceptRouteParams is non-empty for 3-segment nav topics", () => {
  const grouped = groupedConceptRouteParams();
  assert.ok(grouped.length > 0);
  assert.ok(
    !grouped.some((param) => param.slug === "en" || param.cluster === "en"),
  );
});

test("subject hub shorthand resolves task-1 to sd-interview-tasks", async () => {
  const resolved = await resolveConceptOnSubjectHubShorthand(
    "computer-science",
    "system-design",
    "task-1-design-url-shortener",
    "en",
  );
  assert.deepEqual(resolved, {
    topicSlug: "sd-interview-tasks",
    conceptId: "task-1-design-url-shortener",
  });
});
