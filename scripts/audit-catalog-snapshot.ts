/**
 * Catalog snapshot vs cluster map vs track child counts.
 * Run: MYCONSPECT_NOTES_ROOT=../mc-content npx tsx scripts/audit-catalog-snapshot.ts
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { CLUSTER_MARKDOWN_BASENAME } from "../lib/catalog/cluster-topic-files";
import { CONSPECT_TRACK_NODES } from "../lib/catalog/conspect-tracks";
import { buildPhaseCatalog } from "../lib/catalog/expand-catalog";
import { SUBJECT_SNAPSHOT } from "../lib/catalog/subjects-snapshot";
import { getHandbookNav } from "../lib/nav/build-nav-for-locale";
import { resourcesRoot } from "../lib/resourcesRoot";

/** Flat topic dumps erroneously promoted to subjects (see prompt-catalog-frontend-javascript-tree). */
const TOPIC_SUBJECT_SLUG = /^(js-|html-|css-|ts-)/;

/** Subjects allowed with no clusters and no markdown (placeholders). */
const LONE_SUBJECT_ALLOWLIST = new Set([
  "other/engineering-fullstack",
  "other/python",
]);

function subjectCountByTrack(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const subject of SUBJECT_SNAPSHOT) {
    counts.set(subject.track, (counts.get(subject.track) ?? 0) + 1);
  }
  return counts;
}

function expectedTrackChildren(
  trackSegment: string,
  subjectCounts: Map<string, number>,
): number {
  const subjects = subjectCounts.get(trackSegment) ?? 0;
  if (subjects === 1) {
    const subject = SUBJECT_SNAPSHOT.find((s) => s.track === trackSegment);
    return subject?.clusters.length ?? 0;
  }
  return subjects;
}

function main() {
  const failures: string[] = [];
  const warnings: string[] = [];
  const subjectCounts = subjectCountByTrack();
  const catalog = buildPhaseCatalog();
  const { rows } = getHandbookNav("en");

  const unmappedClusters: string[] = [];
  for (const node of catalog) {
    const match = /^clu:([^:]+):([^:]+):(.+)$/.exec(node.id);
    if (!match) continue;
    const [, track, subject, clusterId] = match;
    const key = `${track}/${subject}/${clusterId}`;
    if (!CLUSTER_MARKDOWN_BASENAME[key]) {
      unmappedClusters.push(key);
    }
  }
  if (unmappedClusters.length > 0) {
    failures.push(
      `unmapped clusters (${unmappedClusters.length}): ${unmappedClusters.join(", ")}`,
    );
  }

  for (const subject of SUBJECT_SNAPSHOT) {
    const prefix = `${subject.track}/${subject.slug}/`;
    for (const cluster of subject.clusters) {
      const key = `${prefix}${cluster.id}`;
      if (!CLUSTER_MARKDOWN_BASENAME[key]) {
        failures.push(`snapshot cluster missing map: ${key}`);
      }
    }
    for (const key of Object.keys(CLUSTER_MARKDOWN_BASENAME)) {
      if (!key.startsWith(prefix)) continue;
      const clusterId = key.slice(prefix.length);
      if (!subject.clusters.some((c) => c.id === clusterId)) {
        failures.push(`map key without snapshot cluster: ${key}`);
      }
    }
  }

  for (const subject of SUBJECT_SNAPSHOT) {
    const key = `${subject.track}/${subject.slug}`;
    if (
      subject.clusters.length === 0 &&
      !subject.markdownBasename &&
      !LONE_SUBJECT_ALLOWLIST.has(key)
    ) {
      failures.push(`lone subject (no clusters, no markdown): ${key}`);
    }
    if (TOPIC_SUBJECT_SLUG.test(subject.slug)) {
      failures.push(`topic-shaped subject slug (move to clusters): ${key}`);
    }
  }

  const SKIP_TRACK_CHILD_COUNT = new Set(["behavior", "interviews"]);

  for (const track of CONSPECT_TRACK_NODES) {
    const trackId = track.id;
    const segment = track.segment;
    if (SKIP_TRACK_CHILD_COUNT.has(segment) || track.markdownBasename) {
      continue;
    }
    const childCount = rows.filter((r) => r.parentId === trackId).length;
    const expected = expectedTrackChildren(segment, subjectCounts);
    if (childCount !== expected) {
      failures.push(
        `track ${segment}: ${childCount} direct children, expected ${expected} (subjects=${subjectCounts.get(segment) ?? 0})`,
      );
    }
  }

  const notesRoot = resourcesRoot();
  for (const [key, basename] of Object.entries(CLUSTER_MARKDOWN_BASENAME)) {
    const path = join(notesRoot, "en", `${basename}.md`);
    if (!existsSync(path)) {
      warnings.push(`missing mc-content file for ${key}: ${basename}.md`);
    }
  }

  for (const node of catalog) {
    if (!node.markdownBasename) continue;
    const path = join(notesRoot, "en", `${node.markdownBasename}.md`);
    if (!existsSync(path)) {
      failures.push(
        `catalog node ${node.id} missing file: ${node.markdownBasename}.md`,
      );
    }
  }

  const sample = SUBJECT_SNAPSHOT.length;
  const mappedClusterKeys = Object.keys(CLUSTER_MARKDOWN_BASENAME).length;

  console.log(
    JSON.stringify(
      {
        pass: failures.length === 0,
        subjects: sample,
        catalogNodes: catalog.length,
        clusterMapKeys: mappedClusterKeys,
        failureCount: failures.length,
        warningCount: warnings.length,
        failures: failures.slice(0, 40),
        warnings: warnings.slice(0, 20),
      },
      null,
      2,
    ),
  );

  if (failures.length > 0) {
    process.exitCode = 1;
  }
}

main();
