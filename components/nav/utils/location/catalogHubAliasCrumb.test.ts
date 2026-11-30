import assert from "node:assert/strict";
import test from "node:test";
import {
  clusterHref,
  getCluster,
  getSubject,
  multiTopicClusterIndexTopic,
  topicHref,
} from "@/lib/catalog";
import { handbookNavSections } from "@/lib/nav/handbook";
import { allNavGroups, navGroupsForPath } from "@/lib/nav/sections";
import { catalogBlurb } from "@/lib/i18n/catalog";
import { withHandbookSection } from "@/lib/i18n/sectionPaths";
import { crumbsForPath } from "./crumbs";

const labels = { home: "Home", instructions: "Instructions" };

/** Subject-hub hash clusters (`/databases#nosql`) whose index topic title differs. */
function hashHubAliasPaths(): {
  readonly pathname: string;
  readonly clusterTitle: string;
  readonly topicTitle: string;
}[] {
  const out: {
    readonly pathname: string;
    readonly clusterTitle: string;
    readonly topicTitle: string;
  }[] = [];
  const sections = handbookNavSections("en");
  for (const group of allNavGroups(sections)) {
    for (const entry of group.entries) {
      if (entry.kind !== "subject") {
        continue;
      }
      const subject = getSubject(group.id, entry.subject.slug);
      if (!subject) {
        continue;
      }
      for (const cluster of subject.clusters) {
        if (!clusterHref(subject, cluster).includes("#")) {
          continue;
        }
        const index = multiTopicClusterIndexTopic(subject, cluster);
        if (!index) {
          continue;
        }
        const clusterTitle = catalogBlurb("en", cluster.title);
        const topicTitle = catalogBlurb("en", index.title);
        if (clusterTitle === topicTitle) {
          continue;
        }
        out.push({
          pathname: withHandbookSection(topicHref(index), "conspect", "en"),
          clusterTitle,
          topicTitle,
        });
      }
    }
  }
  return out;
}

test("hash-hub catalog aliases end crumbs at cluster title", () => {
  const sections = handbookNavSections("en");
  const offenders: string[] = [];
  for (const pair of hashHubAliasPaths()) {
    const scoped = navGroupsForPath(sections, pair.pathname);
    const crumbs = crumbsForPath(
      scoped,
      pair.pathname,
      "",
      labels,
      sections,
    ).map((item) => item.label);
    const last = crumbs[crumbs.length - 1];
    if (last === pair.topicTitle || !crumbs.includes(pair.clusterTitle)) {
      offenders.push(
        `${pair.pathname}: [${crumbs.join(" / ")}] expected "${pair.clusterTitle}"`,
      );
    }
  }
  assert.deepEqual(offenders, [], offenders.join("\n"));
});

test("databases NoSQL is a hash-hub alias with index topic", () => {
  const subject = getSubject("databases", "databases");
  assert.ok(subject);
  const cluster = getCluster(subject, "nosql");
  assert.ok(cluster);
  assert.ok(clusterHref(subject, cluster).includes("#nosql"));
  const index = multiTopicClusterIndexTopic(subject, cluster);
  assert.ok(index);
  assert.equal(topicHref(index!), "/databases/nosql");
  assert.notEqual(index!.title, cluster.title);
});
