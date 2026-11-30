import assert from "node:assert/strict";
import test from "node:test";
import {
  clusterTopicBrowseCards,
  getCluster,
  getSubject,
  multiTopicClusterIndexTopic,
} from "@/lib/catalog";

test("NoSQL cluster index browse lists Intro and store topics", () => {
  const database = getSubject("databases", "database");
  assert.ok(database);
  const nosql = getCluster(database, "nosql");
  assert.ok(nosql);
  const indexTopic = multiTopicClusterIndexTopic(database, nosql);
  assert.ok(indexTopic);
  assert.equal(indexTopic.slug, "database-nosql-core");

  const cards = clusterTopicBrowseCards(database, nosql);
  assert.deepEqual(
    cards.map((card) => card.title),
    ["Intro", "MongoDB", "Redis", "ClickHouse"],
  );
  assert.ok(cards.every((card) => card.href.startsWith("/databases/")));
});
