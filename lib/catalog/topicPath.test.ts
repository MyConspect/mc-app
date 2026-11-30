import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getGroupedTopic,
  getTopic,
  groupedTopicHref,
  soleSubjectGroupedCanonicalRedirects,
  topicFromConspectSegments,
  topicHref,
  topicRouteParams,
} from "./index";

test("grouped nodejs core href matches breadcrumb path", () => {
  const topic = getTopic("backend", "nodejs-core");
  assert.ok(topic);
  assert.equal(topicHref(topic!), "/backend/nodejs/core");
});

test("collapsed grouped href uses subject hub path when subject slug equals cluster id", () => {
  const topic = getTopic("computer-science", "computer-science");
  assert.ok(topic);
  assert.equal(topicHref(topic!), "/computer-science/intro");
  const algorithms = getTopic("computer-science", "algorithms-common");
  assert.ok(algorithms);
  assert.equal(topicHref(algorithms!), "/computer-science/algorithms");
});

test("topicFromConspectSegments resolves collapsed grouped path from subject hub segment", () => {
  const topic = topicFromConspectSegments("computer-science", ["intro"]);
  assert.ok(topic);
  assert.equal(topic!.slug, "computer-science");
});

test("topicFromConspectSegments resolves grouped path", () => {
  const topic = topicFromConspectSegments("backend", ["nodejs", "core"]);
  assert.ok(topic);
  assert.equal(topic!.slug, "nodejs-core");
});

test("topicFromConspectSegments still resolves legacy compound slug", () => {
  const topic = topicFromConspectSegments("backend", ["nodejs-core"]);
  assert.ok(topic);
  assert.equal(topic!.slug, "nodejs-core");
});

test("getGroupedTopic maps subject cluster to catalog topic", () => {
  const topic = getGroupedTopic("backend", "nodejs", "core");
  assert.equal(topic?.slug, "nodejs-core");
});

test("hidden grouped topics register dedicated slug routes", () => {
  assert.ok(
    topicRouteParams().some(
      (param) => param.track === "frontend" && param.topic === "js-core",
    ),
  );
});

test("multi-topic cluster siblings use slug hrefs except hub", () => {
  const intro = getTopic("databases", "database-nosql-core");
  const mongo = getTopic("databases", "database-mongodb");
  assert.ok(intro && mongo);
  assert.equal(topicHref(intro!), "/databases/nosql");
  assert.equal(topicHref(mongo!), "/databases/database-mongodb");
});

test("sole-subject databases core omits subject segment", () => {
  const topic = getGroupedTopic("databases", "database", "core");
  assert.ok(topic);
  assert.equal(groupedTopicHref(topic!), "/databases/core");
  assert.equal(topicHref(topic!), "/databases/core");
});

test("topicFromConspectSegments resolves sole-subject grouped cluster segment", () => {
  const topic = topicFromConspectSegments("databases", ["core"]);
  assert.ok(topic);
  assert.equal(topic!.slug, "database-foundations");
});

test("sole-subject grouped cluster registers short slug route", () => {
  assert.ok(
    topicRouteParams().some(
      (param) => param.track === "databases" && param.topic === "core",
    ),
  );
});

test("sole-subject canonical redirects preserve deep path tails", () => {
  const rules = soleSubjectGroupedCanonicalRedirects();
  assert.equal(
    rules.find(
      (rule) =>
        rule.source === "/:locale(en|ru)/conspect/databases/database/:path*",
    )?.destination,
    "/:locale/conspect/databases/:path*",
  );
});
