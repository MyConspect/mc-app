import { markdownBasenameForCluster } from "@/lib/catalog/cluster-topic-files";
import type { SubjectSnapshot } from "@/lib/catalog/subject-snapshot-types";

/** Snapshot cluster that belongs in Interviews, not Conspect theory nav. */
export function isInterviewCluster(
  track: string,
  subject: SubjectSnapshot,
  clusterId: string,
): boolean {
  if (clusterId === "interview" || clusterId.endsWith("-interview")) {
    return true;
  }
  const basename = markdownBasenameForCluster(track, subject.slug, clusterId);
  return basename !== undefined && basename.includes("_interview");
}

export function interviewClustersForSubject(
  subject: SubjectSnapshot,
): SubjectSnapshot["clusters"] {
  return subject.clusters.filter((cluster) =>
    isInterviewCluster(subject.track, subject, cluster.id),
  );
}

export function conspectClustersForSubject(
  subject: SubjectSnapshot,
): SubjectSnapshot["clusters"] {
  return subject.clusters.filter(
    (cluster) => !isInterviewCluster(subject.track, subject, cluster.id),
  );
}

/** Subject contributes at least one non-interview row to Conspect. */
export function subjectHasConspectNav(subject: SubjectSnapshot): boolean {
  if (subject.markdownBasename) {
    return true;
  }
  return conspectClustersForSubject(subject).length > 0;
}
