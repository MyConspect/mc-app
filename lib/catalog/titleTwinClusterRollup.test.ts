import assert from "node:assert/strict";
import test from "node:test";
import {
  clusterIdsRolledUnderTitleTwinParent,
  subjectClustersForTitleTwinRollup,
} from "./titleTwinClusterRollup";

test("nodejs core lists modules under core heading", () => {
  assert.deepEqual(clusterIdsRolledUnderTitleTwinParent("nodejs", "core"), [
    "modules",
  ]);
  const clusters = [
    { id: "core" },
    { id: "modules" },
    { id: "http" },
  ];
  assert.deepEqual(
    subjectClustersForTitleTwinRollup("nodejs", clusters).map((c) => c.id),
    ["core", "http"],
  );
});