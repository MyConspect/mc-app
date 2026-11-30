import assert from "node:assert/strict";
import test from "node:test";
import { SUBJECTS } from "@/lib/catalog";
import { handbookNavForTrack } from "./handbook";
import { navSubjectClusters } from "./subjectClusters";
import { conceptGroupSectionDomId } from "./conceptGroupSection";

test("CSS Core cluster exposes markdown groups as nested sidebar clusters", () => {
  const groups = handbookNavForTrack("en", "frontend");
  const frontend = groups.find((group) => group.id === "frontend");
  assert.ok(frontend);
  const css = frontend.entries.find(
    (entry) => entry.kind === "subject" && entry.subject.slug === "css",
  );
  assert.equal(css?.kind, "subject");
  if (css?.kind !== "subject") {
    return;
  }
  const core = navSubjectClusters(css.subject).find(
    (cluster) => cluster.id === "core",
  );
  assert.ok(core?.nestedClusters?.length);
  const selectorsId = conceptGroupSectionDomId("Selectors & Cascade");
  assert.ok(core.nestedClusters.some((cluster) => cluster.id === selectorsId));
  assert.equal(core.topics.length, 0);
  assert.ok(core.nestedClusters.every((c) => c.topics.length === 1));
  assert.ok(
    core.nestedClusters.every((c) => (c.topics[0]?.concepts.length ?? 0) > 0),
  );
  assert.equal(core.href, "/en/frontend/css/core");
});

test("nested markdown group ids are unique per topic", () => {
  const groups = handbookNavForTrack("en", "frontend");
  const frontend = groups.find((group) => group.id === "frontend");
  assert.ok(frontend);
  for (const entry of frontend.entries) {
    if (entry.kind !== "subject") {
      continue;
    }
    for (const cluster of navSubjectClusters(entry.subject)) {
      const nested = cluster.nestedClusters ?? [];
      if (nested.length === 0) {
        continue;
      }
      const ids = nested.map((row) => row.id);
      assert.equal(
        new Set(ids).size,
        ids.length,
        `duplicate nested cluster id on ${entry.subject.slug}/${cluster.id}`,
      );
    }
  }
});

test("Database NoSQL cluster mirrors SQL nested section rows", () => {
  const groups = handbookNavForTrack("en", "databases");
  const databases = groups.find((group) => group.id === "databases");
  assert.ok(databases);
  const nosql = databases.entries.find(
    (entry) => entry.kind === "cluster" && entry.cluster.id === "nosql",
  );
  assert.equal(nosql?.kind, "cluster");
  if (nosql?.kind !== "cluster") {
    return;
  }
  assert.equal(nosql.cluster.topics.length, 0);
  assert.ok((nosql.cluster.nestedClusters?.length ?? 0) >= 4);
  const introId = conceptGroupSectionDomId("Intro");
  assert.ok(
    nosql.cluster.nestedClusters?.some((cluster) => cluster.id === introId),
  );
  assert.ok(
    nosql.cluster.nestedClusters?.some((cluster) =>
      cluster.topics.some((topic) => topic.slug === "database-mongodb"),
    ),
  );
});

test("Node.js Core dedicated topic promotes markdown groups in sidebar", () => {
  const groups = handbookNavForTrack("en", "backend");
  const backend = groups.find((group) => group.id === "backend");
  assert.ok(backend);
  const nodejs = backend.entries.find(
    (entry) => entry.kind === "subject" && entry.subject.slug === "nodejs",
  );
  assert.equal(nodejs?.kind, "subject");
  if (nodejs?.kind !== "subject") {
    return;
  }
  const core = navSubjectClusters(nodejs.subject).find(
    (cluster) => cluster.id === "core",
  );
  assert.ok(core?.nestedClusters?.length);
  const runtimeId = conceptGroupSectionDomId("Node runtime & core");
  assert.ok(core.nestedClusters.some((cluster) => cluster.id === runtimeId));
  assert.equal(core.topics.length, 0);
  assert.equal(core.href, "/en/backend/nodejs/core");
  assert.ok(
    core.nestedClusters.every((c) => (c.topics[0]?.concepts.length ?? 0) > 0),
  );
});
