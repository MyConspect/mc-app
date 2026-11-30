import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  withoutConcepts,
  withoutSearchText,
  withSidebarConceptOutlinesSections,
} from "./chromeNav";
import { handbookNavSections } from "./handbook";
import type { NavGroup } from "./types";

describe("withoutSearchText", () => {
  it("drops concept bodies used only for notes search", () => {
    const groups: readonly NavGroup[] = [
      {
        id: "frontend",
        title: "Frontend",
        href: "/frontend",
        entries: [
          {
            kind: "topic",
            topic: {
              slug: "js-core",
              href: "/frontend/js-core",
              title: "Core",
              blurb: "Language",
              concepts: [
                {
                  id: "event-loop",
                  title: "Event loop",
                  searchText: "the event loop queues tasks",
                  titleSearchText: "event loop",
                },
              ],
            },
          },
        ],
      },
    ];

    const chrome = withoutSearchText(groups);
    const concept = chrome[0]?.entries[0];
    assert.ok(concept && concept.kind === "topic");
    assert.equal(concept.topic.concepts[0]?.title, "Event loop");
    assert.equal(concept.topic.concepts[0]?.searchText, undefined);
    assert.equal(concept.topic.concepts[0]?.titleSearchText, "event loop");
  });
});

describe("withoutConcepts", () => {
  it("drops concept lists from chrome nav payloads", () => {
    const groups: readonly NavGroup[] = [
      {
        id: "frontend",
        title: "Frontend",
        href: "/frontend",
        entries: [
          {
            kind: "topic",
            topic: {
              slug: "js-core",
              href: "/frontend/js-core",
              title: "Core",
              blurb: "Language",
              concepts: [{ id: "event-loop", title: "Event loop" }],
            },
          },
        ],
      },
    ];

    const chrome = withoutConcepts(groups);
    const concept = chrome[0]?.entries[0];
    assert.ok(concept && concept.kind === "topic");
    assert.equal(concept.topic.concepts.length, 0);
    assert.equal(concept.topic.title, "Core");
  });
});

describe("withSidebarConceptOutlinesSections", () => {
  it("keeps nestedClusters for title-twin Core sidebar groups", () => {
    const sections = withSidebarConceptOutlinesSections(handbookNavSections("en"));
    const backend = sections
      .find((section) => section.id === "conspect")
      ?.groups.find((group) => group.id === "backend");
    const nodejs = backend?.entries.find(
      (entry) => entry.kind === "subject" && entry.subject.slug === "nodejs",
    );
    assert.equal(nodejs?.kind, "subject");
    if (nodejs?.kind !== "subject") {
      return;
    }
    const core = nodejs.subject.clusters.find((cluster) => cluster.id === "core");
    assert.ok((core?.nestedClusters?.length ?? 0) > 0);
    assert.equal(core?.topics[0]?.hideSidebarConcepts, true);
  });
});
