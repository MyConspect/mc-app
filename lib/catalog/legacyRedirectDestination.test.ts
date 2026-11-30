import assert from "node:assert/strict";
import test from "node:test";
import { canonLegacyRedirectDestination } from "./legacyRedirectDestination";

test("GFE test slug lands on interviews topic in one hop", () => {
  assert.equal(
    canonLegacyRedirectDestination(
      "/en/frontend/ts-interview#gfe-test-typescript",
    ),
    "/en/interviews/frontend/typescript/interview#gfe-test-typescript",
  );
});

test("legacy CS intro logical path gets conspect prefix", () => {
  assert.equal(
    canonLegacyRedirectDestination("/en/computer-science/intro"),
    "/en/conspect/computer-science/intro",
  );
  assert.equal(
    canonLegacyRedirectDestination(
      "/:locale(en|ru)/computer-science/intro#programming",
    ),
    "/:locale(en|ru)/conspect/computer-science/intro#programming",
  );
});

test("parameterized legacy merge prefixes conspect", () => {
  assert.equal(
    canonLegacyRedirectDestination("/:locale(en|ru)/computer-science/:topic"),
    "/:locale(en|ru)/conspect/computer-science/:topic",
  );
});

test("already section-prefixed destinations are unchanged", () => {
  assert.equal(
    canonLegacyRedirectDestination("/en/conspect/frontend/react/hooks"),
    "/en/conspect/frontend/react/hooks",
  );
});
