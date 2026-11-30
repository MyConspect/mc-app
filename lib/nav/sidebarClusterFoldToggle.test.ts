import assert from "node:assert/strict";
import test from "node:test";
import { conceptGroupSectionDomId } from "./conceptGroupSection";
import type { NavCluster, NavTopic } from "./types";
import {
  clusterFoldOpenForClusterRow,
  clusterRowOnCatalogTopicPage,
  clusterRowToggleOpen,
  offHubClusterFoldCollapse,
  sidebarClusterFoldHashOnClick,
  subjectHubClusterFoldClick,
  topicConceptFoldClick,
  persistedClusterFoldOpen,
  topicPageClusterFoldClick,
  topicPageClusterFoldExpanded,
  topicPageConceptGroupClick,
} from "./sidebarClusterFoldToggle";

function nosqlCluster(): NavCluster {
  const intro: NavTopic = {
    slug: "database-nosql-core",
    title: "Intro",
    href: "/en/databases/nosql",
    concepts: [],
  };
  return {
    id: "nosql",
    title: "NoSQL",
    href: "/en/databases#nosql",
    topics: [
      intro,
      {
        slug: "mongodb",
        title: "MongoDB",
        href: "/en/conspect/databases/nosql/mongodb",
        concepts: [],
      },
    ],
  };
}

const foldKey = "/en/databases:additional";
const groupId = conceptGroupSectionDomId("Web Security");

test("clusterRowOnCatalogTopicPage is true on multi-topic hub index URL", () => {
  const cluster = nosqlCluster();
  assert.equal(
    clusterRowOnCatalogTopicPage(
      cluster,
      "/en/databases/nosql",
      "/en/databases",
    ),
    true,
  );
  assert.equal(
    clusterRowOnCatalogTopicPage(cluster, "/en/backend/sql", "/en/databases"),
    false,
  );
  assert.equal(
    clusterRowOnCatalogTopicPage(
      cluster,
      "/en/conspect/databases/nosql/mongodb",
      "/en/databases/nosql",
    ),
    false,
    "sibling topic pages should navigate to the hub, not toggle in place",
  );
});

test("sidebarClusterFoldHashOnClick skips hub hash on dedicated topic URLs", () => {
  assert.equal(
    sidebarClusterFoldHashOnClick(
      "/en/databases/nosql",
      "/en/databases",
      "#nosql",
    ),
    null,
  );
  assert.equal(
    sidebarClusterFoldHashOnClick("/en/databases", "/en/databases", "#nosql"),
    "#nosql",
  );
  assert.equal(
    sidebarClusterFoldHashOnClick("/en/databases/nosql", "/en/databases", ""),
    "",
  );
});

test("topicPageClusterFoldExpanded requires topic-on-cluster path and fold keys", () => {
  assert.equal(topicPageClusterFoldExpanded(true, false, false), false);
  assert.equal(topicPageClusterFoldExpanded(true, true, false), true);
  assert.equal(topicPageClusterFoldExpanded(false, true, true), false);
});

test("persistedClusterFoldOpen mirrors either cluster fold key", () => {
  assert.equal(persistedClusterFoldOpen(false, false), false);
  assert.equal(persistedClusterFoldOpen(true, false), true);
  assert.equal(persistedClusterFoldOpen(false, true), true);
});

test("subject hub toggles closed when fold already open", () => {
  const open = clusterFoldOpenForClusterRow(foldKey, foldKey, "additional");
  assert.equal(open, true);

  const click = subjectHubClusterFoldClick(
    foldKey,
    foldKey,
    "additional",
    "#additional",
    true,
    true,
  );
  assert.equal(click.closing, true);
  assert.equal(click.clusterKey, null);
  assert.equal(click.replaceHashWith, "");
});

test("subject hub opens when fold closed without requiring hash", () => {
  const click = subjectHubClusterFoldClick(
    null,
    foldKey,
    "additional",
    "#additional",
    false,
    false,
  );
  assert.equal(click.closing, false);
  assert.equal(click.clusterKey, foldKey);
  assert.equal(click.replaceHashWith, "#additional");
});

test("subject hub second click closes even if hash not synced yet", () => {
  const click = subjectHubClusterFoldClick(
    foldKey,
    foldKey,
    "additional",
    "#additional",
    false,
    false,
  );
  assert.equal(click.closing, true);
  assert.equal(click.clusterKey, null);
  assert.equal(click.replaceHashWith, "");
});

test("subject hub hub-section accordion closes on repeat click without sameHash", () => {
  const click = subjectHubClusterFoldClick(
    foldKey,
    foldKey,
    "additional",
    "#child-concept",
    false,
    true,
    { hubSectionConceptsMode: true, sectionConceptsOpen: true },
  );
  assert.equal(click.closing, true);
  assert.equal(click.clusterKey, null);
  assert.equal(click.replaceHashWith, "");
});

test("catalog cluster id does not count as fold-open for concept-group sections", () => {
  assert.equal(clusterFoldOpenForClusterRow(foldKey, foldKey, groupId), false);
});

test("subject hub concept-group section toggles sidebar fold only", () => {
  const topicKey = "/en/frontend/css#concept-group-selectors-cascade";
  const clickOpen = subjectHubClusterFoldClick(
    null,
    topicKey,
    groupId,
    "#concept-group-selectors-cascade",
    false,
    false,
  );
  assert.equal(clickOpen.closing, false);
  assert.equal(clickOpen.clusterKey, topicKey);
  assert.equal(clickOpen.replaceHashWith, null);

  const clickClose = subjectHubClusterFoldClick(
    topicKey,
    topicKey,
    groupId,
    "#concept-group-selectors-cascade",
    false,
    false,
  );
  assert.equal(clickClose.closing, true);
  assert.equal(clickClose.clusterKey, null);
  assert.equal(clickClose.replaceHashWith, null);
});

test("topic page cluster fold toggles when section hash is focused", () => {
  const topicKey = "/en/databases/sql:concept-group-joins";
  const click = topicPageClusterFoldClick(
    topicKey,
    topicKey,
    "#concept-group-joins",
    true,
    false,
  );
  assert.equal(click.closing, true);
  assert.equal(click.clusterKey, null);
  assert.equal(click.replaceHashWith, "");
});

test("topic page fold toggles closed when open even if child concept hash is active", () => {
  const topicKey = "/en/databases/database-sql#concept-group-intro";
  const hash = "#concept-group-intro";
  const click = topicPageClusterFoldClick(
    topicKey,
    topicKey,
    hash,
    false,
    false,
  );
  assert.equal(click.closing, true);
  assert.equal(click.clusterKey, null);
  assert.equal(click.replaceHashWith, "");
});

test("off-hub cluster click collapses when already open", () => {
  assert.equal(offHubClusterFoldCollapse(foldKey, foldKey), true);
  assert.equal(offHubClusterFoldCollapse(null, foldKey), false);
});

test("subject hub closes when hash focus expanded the row but clusterKey was cleared", () => {
  const click = subjectHubClusterFoldClick(
    null,
    foldKey,
    "variables",
    "#variables",
    true,
    true,
    { foldVisuallyOpen: true },
  );
  assert.equal(click.closing, true);
  assert.equal(click.clusterKey, null);
});

test("topic concept fold toggles from openTopicHref only", () => {
  const href = "/en/frontend/js-data-types";
  const open = topicConceptFoldClick(href, href);
  assert.equal(open.closing, true);
  assert.equal(open.topicHref, null);
  const closed = topicConceptFoldClick(null, href);
  assert.equal(closed.closing, false);
  assert.equal(closed.topicHref, href);
});

test("concept group row toggle stays open when child concept is active", () => {
  assert.equal(
    clusterRowToggleOpen(null, "k", {
      active: false,
      hubConceptActive: true,
      nestedClusterFoldOpen: false,
      clusterDomId: "concept-group-node-runtime-core",
    }),
    true,
  );
});

test("cluster row toggle ignores path-only open state", () => {
  assert.equal(
    clusterRowToggleOpen(null, "k", {
      active: false,
      hubConceptActive: false,
      nestedClusterFoldOpen: false,
      clusterDomId: "core",
    }),
    false,
  );
  assert.equal(
    clusterRowToggleOpen(null, "k", {
      active: true,
      hubConceptActive: false,
      nestedClusterFoldOpen: false,
      clusterDomId: "core",
    }),
    true,
  );
});

test("topic page cluster closes when group hash expanded the row without clusterKey", () => {
  const topicKey = `${foldKey}:concept-group-intro`;
  const click = topicPageClusterFoldClick(
    null,
    topicKey,
    "#concept-group-intro",
    true,
    true,
    true,
  );
  assert.equal(click.closing, true);
  assert.equal(click.clusterKey, null);
});

test("topic page catalog cluster selects parent hash over nested concept-group", () => {
  const parentKey = "/en/conspect/backend/nodejs:core";
  const click = topicPageClusterFoldClick(
    `${parentKey}:concept-group-node-runtime-core`,
    parentKey,
    "#core",
    false,
    false,
    false,
  );
  assert.equal(click.closing, false);
  assert.equal(click.clusterKey, parentKey);
  assert.equal(click.replaceHashWith, "#core");
});

test("topic page concept group opens main hash when sidebar fold already open", () => {
  const topicKey = "/en/backend/nodejs-core:concept-group-node-runtime-core";
  const hash = "#concept-group-node-runtime-core";
  const click = topicPageConceptGroupClick(
    topicKey,
    topicKey,
    hash,
    false,
    false,
    true,
  );
  assert.equal(click.closing, false);
  assert.equal(click.clusterKey, topicKey);
  assert.equal(click.replaceHashWith, hash);
});
