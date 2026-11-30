import assert from "node:assert/strict";
import { describe, it, beforeEach } from "node:test";
import {
  clearPendingNav,
  getPendingPathname,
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
});
