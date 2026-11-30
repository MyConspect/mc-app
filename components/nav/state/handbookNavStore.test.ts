import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import {
  clearClientPathname,
  clearPendingNav,
  getClientPathname,
  getPendingPathname,
  reconcileClientPathWithRouter,
  setClientPathname,
  setPendingNav,
  syncPendingFromRouter,
} from "./handbookNavStore";

describe("handbookNavStore", () => {
  beforeEach(() => {
    clearPendingNav();
  });

  it("sets and clears pending pathname", () => {
    setPendingNav("/en/conspect/frontend/css", "");
    assert.equal(getPendingPathname(), "/en/conspect/frontend/css");
    clearPendingNav();
    assert.equal(getPendingPathname(), "");
  });

  it("clears pending when hash matches committed", () => {
    setPendingNav("/en/conspect/frontend/css", "#intro");
    syncPendingFromRouter(
      "/en/conspect/frontend/css",
      "#intro",
      "/en/conspect/frontend/css",
      "#intro",
      true,
    );
    assert.equal(getPendingPathname(), "");
  });

  it("clears pending when pathname matches and pending hash is empty", () => {
    setPendingNav("/en/conspect/frontend/css", "");
    syncPendingFromRouter(
      "/en/conspect/frontend/css",
      "",
      "/en/conspect/frontend/css",
      "",
      true,
    );
    assert.equal(getPendingPathname(), "");
  });

  it("clears pending when usePending is false", () => {
    setPendingNav("/en/conspect/backend", "");
    syncPendingFromRouter(
      "/en/conspect/frontend/css",
      "",
      "/en/conspect/backend",
      "",
      false,
    );
    assert.equal(getPendingPathname(), "");
  });

  it("reconcileClientPathWithRouter drops soft path on a different topic", () => {
    setClientPathname(
      "/en/conspect/databases/core/database-overview/pacelc-theorem",
    );
    reconcileClientPathWithRouter("/en/conspect/frontend/css");
    assert.equal(getClientPathname(), "");
  });

  it("keeps client path while router stays on same topic index", () => {
    clearClientPathname();
    setClientPathname(
      "/en/conspect/databases/core/database-overview/pacelc-theorem",
    );
    reconcileClientPathWithRouter(
      "/en/conspect/databases/core/database-overview",
    );
    assert.equal(
      getClientPathname(),
      "/en/databases/core/database-overview/pacelc-theorem",
    );
  });

  it("setPendingNav clears client path for cross-topic hops", () => {
    setClientPathname(
      "/en/conspect/databases/core/database-overview/primitives",
    );
    setPendingNav("/en/conspect/frontend/css", "");
    assert.equal(getClientPathname(), "");
  });
});
