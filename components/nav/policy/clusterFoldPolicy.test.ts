import assert from "node:assert/strict";
import test from "node:test";
import {
  clusterFoldDrillHighlighted,
  clusterNavFoldExpanded,
} from "./clusterFoldPolicy";

test("clusterFoldDrillHighlighted not on hub without fold key or hash", () => {
  assert.equal(
    clusterFoldDrillHighlighted({
      searching: false,
      clusterOpen: true,
      onHub: true,
      clusterFoldOpen: false,
      hashMatchesCluster: false,
      topicMatchesPath: false,
      active: false,
      hubConceptActive: false,
      nestedClusterFoldOpen: false,
      topicPageClusterUserOpen: false,
      clusterIsConceptGroupSection: false,
    }),
    false,
  );
  assert.equal(
    clusterFoldDrillHighlighted({
      searching: false,
      clusterOpen: true,
      onHub: true,
      clusterFoldOpen: true,
      hashMatchesCluster: false,
      topicMatchesPath: false,
      active: false,
      hubConceptActive: false,
      nestedClusterFoldOpen: false,
      topicPageClusterUserOpen: false,
      clusterIsConceptGroupSection: false,
    }),
    true,
  );
});

test("clusterFoldDrillHighlighted when nested cluster fold is open on hub", () => {
  assert.equal(
    clusterFoldDrillHighlighted({
      searching: false,
      clusterOpen: true,
      onHub: true,
      clusterFoldOpen: false,
      hashMatchesCluster: false,
      topicMatchesPath: false,
      active: false,
      hubConceptActive: false,
      nestedClusterFoldOpen: true,
      topicPageClusterUserOpen: false,
      clusterIsConceptGroupSection: false,
    }),
    true,
  );
});

test("clusterFoldDrillHighlighted when topic-on-cluster path expanded", () => {
  assert.equal(
    clusterFoldDrillHighlighted({
      searching: false,
      clusterOpen: true,
      onHub: false,
      clusterFoldOpen: false,
      hashMatchesCluster: false,
      topicMatchesPath: false,
      active: false,
      hubConceptActive: false,
      nestedClusterFoldOpen: false,
      topicPageClusterUserOpen: true,
      clusterIsConceptGroupSection: false,
    }),
    true,
  );
});

test("clusterNavFoldExpanded respects pathMayExpandClusterFold", () => {
  assert.equal(
    clusterNavFoldExpanded({
      searching: false,
      clusterFoldOpen: false,
      pathMayExpandClusterFold: false,
      active: true,
      nestedClusterFoldOpen: false,
      topicPageClusterUserOpen: false,
      clusterId: "modules",
      hashMatchesCluster: false,
      hubConceptActive: true,
      hubFoldExclusive: false,
      openClusterKey: null,
      clusterKey: "key",
    }),
    false,
  );
  assert.equal(
    clusterNavFoldExpanded({
      searching: false,
      clusterFoldOpen: true,
      pathMayExpandClusterFold: false,
      active: false,
      nestedClusterFoldOpen: false,
      topicPageClusterUserOpen: false,
      clusterId: "modules",
      hashMatchesCluster: false,
      hubConceptActive: false,
      hubFoldExclusive: false,
      openClusterKey: null,
      clusterKey: "key",
    }),
    true,
  );
});