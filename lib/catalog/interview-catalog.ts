import { markdownBasenameForCluster } from "@/lib/catalog/cluster-topic-files";
import { interviewClustersForSubject } from "@/lib/catalog/interview-cluster";
import { getSubjectSnapshot } from "@/lib/catalog/topic-bindings";
import type { CatalogNode } from "@/lib/catalog/types";

function interviewTrackNodeId(track: string): string {
  return `int-track-${track}`;
}

/** Conspect snapshot cluster id — redundant as a sidebar row under Interviews. */
function isGenericInterviewClusterId(clusterId: string): boolean {
  return clusterId === "interview";
}

/** Step 2–3 rows for the Interviews section (interview clusters + markdown only). */
export function catalogInterviewNodesFromSubjects(
  trackInterviewMarkdown?: Map<string, string>,
): CatalogNode[] {
  const nodes: CatalogNode[] = [];
  const topicOnTrack = trackInterviewMarkdown ?? new Map<string, string>();
  const subjects = getSubjectSnapshot().filter(
    (subject) => interviewClustersForSubject(subject).length > 0,
  );

  for (const subject of subjects) {
    const clusters = interviewClustersForSubject(subject);
    const trackId = interviewTrackNodeId(subject.track);
    const subjectId = `int-subj:${subject.track}:${subject.slug}`;

    const singleGenericInterview =
      clusters.length === 1 && isGenericInterviewClusterId(clusters[0]!.id);

    if (singleGenericInterview) {
      const cluster = clusters[0]!;
      const markdownBasename = markdownBasenameForCluster(
        subject.track,
        subject.slug,
        cluster.id,
      );
      if (!markdownBasename) {
        continue;
      }
      if (subject.slug === subject.track) {
        topicOnTrack.set(trackId, markdownBasename);
        continue;
      }
      nodes.push({
        id: subjectId,
        parentId: trackId,
        step: 2,
        segment: subject.slug,
        section: "interviews",
        label: { en: subject.title, ru: subject.title },
        markdownBasename,
      });
      continue;
    }

    nodes.push({
      id: subjectId,
      parentId: trackId,
      step: 2,
      segment: subject.slug,
      section: "interviews",
      label: { en: subject.title, ru: subject.title },
    });

    for (const cluster of clusters) {
      const clusterId = `int-clu:${subject.track}:${subject.slug}:${cluster.id}`;
      const markdownBasename = markdownBasenameForCluster(
        subject.track,
        subject.slug,
        cluster.id,
      );
      if (!markdownBasename) {
        continue;
      }

      const label = isGenericInterviewClusterId(cluster.id)
        ? { en: subject.title, ru: subject.title }
        : { en: cluster.title, ru: cluster.title };

      nodes.push({
        id: clusterId,
        parentId: subjectId,
        step: 3,
        segment: cluster.id,
        section: "interviews",
        label,
        markdownBasename,
      });
    }
  }

  return nodes;
}
