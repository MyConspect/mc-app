import { readFileSync } from "node:fs";
import path from "node:path";
import type { SubjectSnapshot } from "@/lib/catalog/subject-snapshot-types";
import { SUBJECT_SNAPSHOT } from "@/lib/catalog/subjects-snapshot";
import { resourcesRoot } from "@/lib/resourcesRoot";

export type TopicBinding = {
  track: string;
  subject: string;
  markdownBasename: string;
  cluster?: string;
  clusterTitle?: string;
};

export type TopicBindingsFile = {
  version: number;
  bindings: TopicBinding[];
};

function clusterTitleFromId(clusterId: string): string {
  return clusterId
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function loadTopicBindingsFile(): TopicBinding[] {
  const filePath = path.join(resourcesRoot(), "catalog", "topic-bindings.json");
  try {
    const raw = readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as TopicBindingsFile;
    if (parsed.version !== 1 || !Array.isArray(parsed.bindings)) {
      return [];
    }
    return parsed.bindings;
  } catch {
    return [];
  }
}

/** Merge mc-content bindings onto the static subject snapshot (tree shape stays in mc-app). */
export function applyTopicBindings(
  subjects: SubjectSnapshot[],
  bindings: TopicBinding[],
): SubjectSnapshot[] {
  if (bindings.length === 0) {
    return subjects;
  }

  const merged = subjects.map((subject) => ({
    ...subject,
    clusters: subject.clusters.map((cluster) => ({ ...cluster })),
  }));

  for (const binding of bindings) {
    const subject = merged.find(
      (s) => s.track === binding.track && s.slug === binding.subject,
    );
    if (!subject) {
      continue;
    }

    if (!binding.cluster) {
      subject.markdownBasename = binding.markdownBasename;
      continue;
    }

    let cluster = subject.clusters.find((c) => c.id === binding.cluster);
    if (!cluster) {
      cluster = {
        id: binding.cluster,
        title: binding.clusterTitle ?? clusterTitleFromId(binding.cluster),
        markdownBasename: binding.markdownBasename,
      };
      subject.clusters.push(cluster);
    } else {
      cluster.markdownBasename = binding.markdownBasename;
      if (binding.clusterTitle) {
        cluster.title = binding.clusterTitle;
      }
    }
  }

  return merged;
}

let cachedSubjects: SubjectSnapshot[] | undefined;

/** Subject tree for catalog build (snapshot + mc-content topic bindings). */
export function getSubjectSnapshot(): SubjectSnapshot[] {
  if (!cachedSubjects) {
    cachedSubjects = applyTopicBindings(
      SUBJECT_SNAPSHOT,
      loadTopicBindingsFile(),
    );
  }
  return cachedSubjects;
}
