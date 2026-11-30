import assert from "node:assert/strict";
import { test } from "node:test";
import type { NavCluster } from "@/lib/nav";
import {
  clusterActiveConceptTopicHref,
  clusterHasActiveConcept,
  clusterHasActiveConceptOnPath,
} from "./shared";

const sqlLikeCluster: NavCluster = {
  id: "sql",
  title: "SQL",
  href: "/en/databases/sql",
  topics: [],
  nestedClusters: [
    {
      id: "concept-group-intro",
      title: "Intro",
      href: "/en/databases/sql#concept-group-intro",
      topics: [
        {
          slug: "database-sql",
          href: "/en/databases/sql",
          title: "Intro",
          blurb: "",
          concepts: [{ id: "acid", title: "ACID" }],
        },
      ],
    },
  ],
};

test("clusterHasActiveConcept matches duplicate ids anywhere in tree", () => {
  assert.equal(clusterHasActiveConcept(sqlLikeCluster, "acid"), true);
});

test("clusterHasActiveConceptOnPath scopes to current topic URL", () => {
  assert.equal(
    clusterHasActiveConceptOnPath(
      sqlLikeCluster,
      "acid",
      "/en/conspect/databases/core",
    ),
    false,
  );
  assert.equal(
    clusterHasActiveConceptOnPath(
      sqlLikeCluster,
      "acid",
      "/en/conspect/databases/sql",
    ),
    true,
  );
  assert.equal(
    clusterHasActiveConceptOnPath(
      sqlLikeCluster,
      "acid",
      "/en/conspect/databases/sql/acid",
    ),
    true,
  );
});

test("clusterActiveConceptTopicHref resolves owning topic", () => {
  assert.equal(
    clusterActiveConceptTopicHref(sqlLikeCluster, "acid"),
    "/en/databases/sql",
  );
});

test("cap-theorem on system-design core does not match databases sql tree", () => {
  assert.equal(
    clusterHasActiveConceptOnPath(
      sqlLikeCluster,
      "cap-theorem",
      "/en/conspect/computer-science/system-design/core",
    ),
    false,
  );
});
