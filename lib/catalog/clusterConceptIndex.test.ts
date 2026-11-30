import assert from "node:assert/strict";
import test from "node:test";
import { getSubject } from "@/lib/catalog";
import { clusterIndexShouldSplitTopicGroups } from "./clusterIndexSplitPolicy";
import {
  subjectClusterSectionsForLocale,
  subjectHubTitleTwinLinkOnly,
} from "./localizeSubjectClusters";

test("computer-science Core hub lists Core concepts on the subject index", () => {
  const core = getSubject("computer-science", "intro");
  assert.ok(core);
  const sections = subjectClusterSectionsForLocale("en", core);
  assert.equal(sections.length, 1);
  assert.equal(sections[0]?.cluster.title, "Intro");
  assert.ok((sections[0]?.items.length ?? 0) > 0);
  assert.match(sections[0]?.headingHref ?? "", /computer-science(\/intro)?$/);
  const titles = sections[0]?.items.map((item) => item.title) ?? [];
  assert.ok(titles.includes("Programming paradigm"));
  assert.ok(titles.includes("Logic programming"));
});

test("data-structures hub uses grouped index rows (not title-twin link-only)", () => {
  const dataStructures = getSubject("computer-science", "data-structures");
  assert.ok(dataStructures);
  assert.equal(subjectHubTitleTwinLinkOnly(dataStructures, "en"), false);
  const algorithms = getSubject("computer-science", "algorithms");
  assert.ok(algorithms);
  assert.equal(subjectHubTitleTwinLinkOnly(algorithms, "en"), false);
});

test("data-structures subject hub lists concepts under each cluster", () => {
  const dataStructures = getSubject("computer-science", "data-structures");
  assert.ok(dataStructures);
  const sections = subjectClusterSectionsForLocale("en", dataStructures);
  const linear = sections.find((section) => section.cluster.id === "linear");
  const trees = sections.find((section) => section.cluster.id === "trees");
  const advanced = sections.find(
    (section) => section.cluster.id === "advanced",
  );
  assert.ok(linear);
  assert.ok(trees);
  assert.ok(advanced);
  assert.ok((linear.items.length ?? 0) > 0);
  assert.ok((trees.items.length ?? 0) > 0);
  assert.ok((advanced.items.length ?? 0) > 0);
});

test("frontend Core Accessibility index omits GFE interview group row", () => {
  const core = getSubject("frontend", "core");
  assert.ok(core);
  const sections = subjectClusterSectionsForLocale("en", core);
  const accessibility = sections.find(
    (section) => section.cluster.id === "accessibility",
  );
  assert.ok(accessibility);
  assert.equal(
    accessibility.items.some((item) => /\binterview\b/i.test(item.title)),
    false,
  );
});

test("message broker Brokers omits title-twin Kafka headings", () => {
  const messageBroker = getSubject("advanced", "message-broker");
  assert.ok(messageBroker);
  const sections = subjectClusterSectionsForLocale("en", messageBroker);
  const brokers = sections.find((section) => section.cluster.id === "brokers");
  assert.ok(brokers);
  const titles = brokers.items.map((item) => item.title);
  assert.ok(titles.includes("Kafka"));
  assert.ok(titles.includes("RabbitMQ"));
  assert.ok(titles.includes("NATS"));
  const kafkaHeadings = brokers.items.filter(
    (item) => item.indexRowKind === "group-heading" && item.title === "Kafka",
  );
  assert.equal(kafkaHeadings.length, 0);
  assert.equal(
    brokers.items.filter((item) => item.title === "Kafka").length,
    1,
  );
});

test("nodejs subject hub lists core with modules rolled under core heading", () => {
  const nodejs = getSubject("backend", "nodejs");
  assert.ok(nodejs);
  assert.equal(subjectHubTitleTwinLinkOnly(nodejs, "en"), true);
  const sections = subjectClusterSectionsForLocale("en", nodejs, {
    expandTitleTwinTopics: false,
    titleTwinGroupHeadingsOnly: true,
  });
  assert.equal(sections.length, 3);
  const core = sections.find((section) => section.cluster.id === "core");
  assert.ok(core);
  assert.match(core.headingHref ?? "", /\/backend\/nodejs\/core$/);
  assert.deepEqual(
    core.items.map((item) => item.title),
    ["Node runtime & core", "Streams, buffers & I/O", "Modules"],
  );
  assert.ok(
    core.items.every((item) => item.indexRowKind === undefined),
    "hub lists first-level links only",
  );
  assert.ok(
    !core.items.some((item) => item.title === "Event loop"),
    "no concept bullets on subject hub",
  );
  const http = sections.find((section) => section.cluster.id === "http");
  assert.ok(http);
  assert.ok(http.items.some((item) => item.title === "Express & HTTP"));
  assert.ok(
    !http.items.some((item) => item.title === "Express overview"),
    "no inline concepts under HTTP groups on hub",
  );
  assert.equal(
    sections.find((section) => section.cluster.id === "modules"),
    undefined,
  );
  const additional = sections.find(
    (section) => section.cluster.id === "additional",
  );
  assert.ok(additional);
  assert.deepEqual(additional.items, []);
  for (const section of sections) {
    assert.match(
      section.headingHref ?? "",
      /\/backend\/nodejs\/(core|modules|http|additional)$/,
    );
    assert.ok(
      !section.items.some((item) => item.title === section.cluster.title),
    );
  }
});

test("clusterIndexShouldSplitTopicGroups — title-twin hub sections stay grouped", () => {
  const nodejs = getSubject("backend", "nodejs");
  assert.ok(nodejs);
  const sections = subjectClusterSectionsForLocale("en", nodejs, {
    expandTitleTwinTopics: false,
    titleTwinGroupHeadingsOnly: true,
  });
  assert.equal(clusterIndexShouldSplitTopicGroups(sections), false);
});

test("System design subject hub index depth", () => {
  const systemDesign = getSubject("computer-science", "system-design");
  assert.ok(systemDesign);
  const sections = subjectClusterSectionsForLocale("en", systemDesign);
  const sdCore = sections.find((section) => section.cluster.id === "core");
  assert.ok(sdCore);
  assert.match(sdCore.headingHref ?? "", /system-design\/core/);
  assert.deepEqual(
    sdCore.items.map((item) => item.title),
    ["1. Foundations", "2. Distributed systems"],
  );
  assert.ok(
    sdCore.items.every(
      (item) => item.indexRowKind !== "group-heading" || item.title.length > 0,
    ),
  );
  assert.equal(
    sdCore.items.some((item) => item.title === "System design overview"),
    false,
  );
  const principles = sections.find(
    (section) => section.cluster.id === "principles",
  );
  const architecture = sections.find(
    (section) => section.cluster.id === "architecture",
  );
  assert.ok(principles);
  assert.equal(principles.cluster.title, "Principles");
  assert.deepEqual(
    principles.items.map((item) => item.title),
    ["OOP & SOLID", "DRY, KISS, YAGNI", "GRASP"],
  );
  assert.ok(
    principles.items.every((item) => item.indexRowKind !== "group-heading"),
  );
  assert.ok(architecture);
  assert.equal(architecture.cluster.title, "Architecture");
  assert.deepEqual(
    architecture.items.map((item) => item.title),
    ["Styles", "Architecture patterns", "Design patterns", "Data"],
  );
  assert.equal(
    architecture.items.some((item) => item.title === "Monolithic architecture"),
    false,
  );
});

test("nested multi-topic mode inlines concept rows under topic headings", () => {
  const systemDesign = getSubject("computer-science", "system-design");
  assert.ok(systemDesign);
  const sections = subjectClusterSectionsForLocale("en", systemDesign, {
    multiTopicChildren: "nested",
  });
  const architecture = sections.find(
    (section) => section.cluster.id === "architecture",
  );
  assert.ok(architecture);
  assert.ok(
    architecture.items.some(
      (item) =>
        item.indexRowKind === "group-heading" && item.title === "Styles",
    ),
  );
  assert.ok(
    architecture.items.some((item) => item.title === "Monolithic architecture"),
  );
});
