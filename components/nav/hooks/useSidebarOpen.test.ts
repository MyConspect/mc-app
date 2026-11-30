import assert from "node:assert/strict";
import test from "node:test";
import type { NavRootSection } from "@/lib/nav";
import { queueHandbookNavigate } from "../navigateHandbook";
import { takePendingHashForPath } from "../utils/hash";
import {
  activeTrackIdForNavPath,
  consumeCollapseTracksOnSectionChange,
  dispatchSidebarCollapseTracks,
  foldFromSync,
  sidebarNavLocation,
  trackFoldForHandbookHref,
} from "./useSidebarOpen";

const sections: readonly NavRootSection[] = [
  {
    id: "conspect",
    title: "Conspect",
    groups: [
      {
        id: "frontend",
        title: "Frontend",
        href: "/en/frontend",
        entries: [],
      },
      {
        id: "ai",
        title: "AI",
        href: "/en/ai",
        entries: [],
      },
      {
        id: "backend",
        title: "Backend",
        href: "/en/backend",
        entries: [],
      },
    ],
  },
  {
    id: "interviews",
    title: "Interviews",
    groups: [
      {
        id: "backend",
        title: "Backend",
        href: "/en/backend",
        entries: [
          {
            kind: "topic",
            topic: {
              slug: "nodejs-interview",
              href: "/en/backend/nodejs-interview",
              title: "Node.js",
              blurb: "",
              concepts: [],
            },
          },
        ],
      },
    ],
  },
];

test("queued track change ignores the previous track hash", () => {
  queueHandbookNavigate("/en/backend");
  try {
    const nav = sidebarNavLocation(sections, "/en/frontend", "#interview");
    assert.equal(nav.pathname, "/en/backend");
    assert.equal(nav.hash, "");
    assert.equal(nav.location.clusterKey, null);
    assert.equal(activeTrackIdForNavPath(sections, nav.pathname), "backend");
  } finally {
    takePendingHashForPath("/en/backend");
  }
});

test("active track follows pending path while router pathname is stale", () => {
  queueHandbookNavigate("/en/ai");
  try {
    assert.equal(activeTrackIdForNavPath(sections, "/en/frontend"), "frontend");
    const nav = sidebarNavLocation(sections, "/en/frontend", "");
    assert.equal(activeTrackIdForNavPath(sections, nav.pathname), "ai");
  } finally {
    takePendingHashForPath("/en/ai");
  }
});

test("an interview topic does not open a cluster", () => {
  const nav = sidebarNavLocation(sections, "/en/backend/nodejs-interview", "");
  assert.equal(nav.location.clusterKey, null);
});

test("trackFoldForHandbookHref matches sidebarNavLocation", () => {
  const pathname = "/en/frontend";
  assert.deepEqual(
    trackFoldForHandbookHref(sections, pathname, ""),
    sidebarNavLocation(sections, pathname, "").location,
  );
});

test("foldFromSync clears cluster when URL is subject hub only", () => {
  const previous = {
    topicHref: "/en/backend/nodejs/http",
    subjectHref: "/en/backend/nodejs",
    clusterKey: "/en/backend/nodejs#core",
    sectionKey: null,
  };
  const location = {
    topicHref: null,
    subjectHref: "/en/backend/nodejs",
    clusterKey: null,
    sectionKey: null,
  };
  const next = foldFromSync(location, previous, false);
  assert.equal(next.clusterKey, null);
  assert.equal(next.topicHref, null);
});

test("section radio collapse is consumed once and does not leak to the next nav", () => {
  consumeCollapseTracksOnSectionChange();
  dispatchSidebarCollapseTracks();
  assert.equal(consumeCollapseTracksOnSectionChange(), true);
  assert.equal(consumeCollapseTracksOnSectionChange(), false);
});
