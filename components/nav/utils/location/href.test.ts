import assert from "node:assert/strict";
import test from "node:test";
import type { NavCluster } from "@/lib/nav";
import { clusterTrailCrumbHrefs, crumbHrefForPathname } from "./href";

test("crumbHrefForPathname prefixes conspect paths from logical pathname", () => {
  assert.equal(
    crumbHrefForPathname("/backend/nodejs", "/backend/nodejs/core"),
    "/en/conspect/backend/nodejs",
  );
});

test("crumbHrefForPathname keeps interviews section on prefixed pathname", () => {
  assert.equal(
    crumbHrefForPathname("/frontend/js-interview", "/en/interviews/frontend/js-interview"),
    "/en/interviews/frontend/js-interview",
  );
});

test("clusterTrailCrumbHrefs prefixes cluster trail hrefs", () => {
  const cluster: NavCluster = {
    id: "core",
    title: "Core",
    href: "/backend/nodejs/core",
    topics: [],
  };
  const out = clusterTrailCrumbHrefs(
    cluster,
    undefined,
    "/en/conspect/backend/nodejs/core",
    "en",
  );
  assert.equal(out[0]?.href, "/en/conspect/backend/nodejs/core");
});