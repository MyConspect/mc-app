import assert from "node:assert/strict";
import test from "node:test";
import type { NavCluster } from "@/lib/nav";
import {
  clusterTrailCrumbHrefs,
  crumbHrefForPathname,
  hrefPathMatchesHighlight,
} from "./href";

test("crumbHrefForPathname prefixes conspect paths from logical pathname", () => {
  assert.equal(
    crumbHrefForPathname("/backend/nodejs", "/backend/nodejs/core"),
    "/en/conspect/backend/nodejs",
  );
});

test("crumbHrefForPathname keeps interviews section on prefixed pathname", () => {
  assert.equal(
    crumbHrefForPathname(
      "/frontend/js-interview",
      "/en/interviews/frontend/js-interview",
    ),
    "/en/interviews/frontend/js-interview",
  );
});

test("hrefPathMatchesHighlight rejects hash rows on bare topic URL", () => {
  const path = "/en/conspect/backend/nodejs/core";
  const section = "concept-group-node-runtime-core";
  assert.equal(hrefPathMatchesHighlight(path, "", path, `#${section}`), false);
  assert.equal(
    hrefPathMatchesHighlight(path, section, path, `#${section}`),
    true,
  );
  assert.equal(hrefPathMatchesHighlight(path, "", path, ""), true);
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
