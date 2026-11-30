import assert from "node:assert/strict";
import test from "node:test";
import {
  clearPendingDepartureTrack,
  setPendingDepartureTrack,
} from "./handbookPending";
import {
  handbookNavHashForOpenState,
  pendingNavSharesTrack,
  shouldUsePendingNavPath,
} from "./pendingHighlight";

test("pendingNavSharesTrack matches track segment only", () => {
  assert.equal(
    pendingNavSharesTrack("/en/frontend/js/core", "/en/frontend/html"),
    true,
  );
  assert.equal(
    pendingNavSharesTrack("/en/frontend/js/core", "/en/backend"),
    false,
  );
  assert.equal(
    pendingNavSharesTrack("/en/backend/nodejs", "/en/frontend"),
    false,
  );
});

test("shouldUsePendingNavPath is true for cross-track track-header nav", () => {
  assert.equal(
    shouldUsePendingNavPath(
      "/en/conspect/frontend/javascript/core/data-types",
      "/en/conspect/backend",
    ),
    true,
  );
});

test("handbookNavHashForOpenState drops committed hash on cross-track pending", () => {
  const usePending = shouldUsePendingNavPath(
    "/en/frontend/js/core",
    "/en/backend",
  );
  assert.equal(usePending, true);
  assert.equal(
    handbookNavHashForOpenState(
      "/en/frontend/js/core",
      "#types",
      "/en/backend",
      "",
      usePending,
    ),
    "",
  );
});

test("shouldUsePendingNavPath drops stale cross-track pending after router commits", () => {
  setPendingDepartureTrack("backend");
  assert.equal(
    shouldUsePendingNavPath(
      "/en/conspect/computer-science/intro",
      "/en/conspect/backend/nodejs/core",
    ),
    false,
  );
  clearPendingDepartureTrack();
});

test("shouldUsePendingNavPath keeps cross-track pending while still on departure track", () => {
  setPendingDepartureTrack("computer-science");
  assert.equal(
    shouldUsePendingNavPath(
      "/en/conspect/computer-science/intro",
      "/en/conspect/backend",
    ),
    true,
  );
  clearPendingDepartureTrack();
});

test("shouldUsePendingNavPath keeps pending for same-topic concept path hops", () => {
  assert.equal(
    shouldUsePendingNavPath(
      "/en/conspect/frontend/javascript/core/data-types/primitive-types",
      "/en/conspect/frontend/javascript/core/data-types/value-types",
    ),
    true,
  );
});

test("handbookNavHashForOpenState keeps committed hash on same-track pending hub", () => {
  const usePending = shouldUsePendingNavPath(
    "/en/frontend/js/core",
    "/en/frontend",
  );
  assert.equal(
    handbookNavHashForOpenState(
      "/en/frontend/js/core",
      "#types",
      "/en/frontend",
      "",
      usePending,
    ),
    "#types",
  );
});
