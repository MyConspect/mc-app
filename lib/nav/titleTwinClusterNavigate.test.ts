import assert from "node:assert/strict";
import { test } from "node:test";
import type { NavCluster, NavTopic } from "./types";
import {
  clusterHubIndexTopic,
  shouldNavigateToTitleTwinCluster,
  titleTwinClusterTargetPath,
} from "./titleTwinClusterNavigate";

function stubCluster(
  id: string,
  title: string,
  href: string,
  topics: NavTopic[],
): NavCluster {
  return {
    id,
    title,
    href,
    topics,
  };
}

function stubTopic(slug: string, title: string, href: string): NavTopic {
  return {
    slug,
    title,
    href,
    concepts: [],
  };
}

test("titleTwinClusterTargetPath uses pathname not subject fallback when href is topic", () => {
  assert.equal(
    titleTwinClusterTargetPath(
      "/en/conspect/backend/nodejs/core",
      "/en/backend/nodejs",
    ),
    "/en/conspect/backend/nodejs/core",
  );
});

test("shouldNavigateToTitleTwinCluster is true from subject hub", () => {
  assert.equal(
    shouldNavigateToTitleTwinCluster(
      "/en/conspect/backend/nodejs",
      "/en/conspect/backend/nodejs/core",
      "/en/backend/nodejs",
    ),
    true,
  );
});

test("shouldNavigateToTitleTwinCluster is true from sibling topic", () => {
  assert.equal(
    shouldNavigateToTitleTwinCluster(
      "/en/conspect/backend/nodejs/modules",
      "/en/conspect/backend/nodejs/core",
      "/en/backend/nodejs",
    ),
    true,
  );
});

test("clusterHubIndexTopic is true when multi-topic topic URL matches cluster hub", () => {
  const cluster = stubCluster("nosql", "NoSQL", "/en/databases#nosql", [
    stubTopic("intro", "Intro", "/en/databases/nosql"),
    stubTopic("cap-theorem", "CAP", "/en/conspect/databases/nosql/cap-theorem"),
  ]);
  assert.equal(clusterHubIndexTopic(cluster, cluster.topics[0]!), true);
  assert.equal(clusterHubIndexTopic(cluster, cluster.topics[1]!), false);
});

test("clusterHubIndexTopic is false when index topic title matches cluster", () => {
  const cluster = stubCluster(
    "ecosystem",
    "Ecosystem",
    "/en/frontend/react/ecosystem",
    [
      stubTopic("react-ecosystem", "Ecosystem", "/en/frontend/react/ecosystem"),
      stubTopic("redux", "Redux", "/en/frontend/react-redux"),
    ],
  );
  assert.equal(clusterHubIndexTopic(cluster, cluster.topics[0]!), false);
});

test("clusterHubIndexTopic is false for single-topic clusters", () => {
  const cluster = stubCluster("sql", "SQL", "/en/databases/sql", [
    stubTopic("sql", "SQL", "/en/databases/sql"),
  ]);
  assert.equal(clusterHubIndexTopic(cluster, cluster.topics[0]!), false);
});

test("shouldNavigateToTitleTwinCluster is false on dedicated topic URL", () => {
  assert.equal(
    shouldNavigateToTitleTwinCluster(
      "/en/conspect/backend/nodejs/core",
      "/en/conspect/backend/nodejs/core",
      "/en/backend/nodejs",
    ),
    false,
  );
});
