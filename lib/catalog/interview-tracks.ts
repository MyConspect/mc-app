import type { CatalogNode } from "@/lib/catalog/types";
import { CONSPECT_TRACK_NODES } from "@/lib/catalog/conspect-tracks";
import { catalogInterviewNodesFromSubjects } from "@/lib/catalog/interview-catalog";
import { interviewClustersForSubject } from "@/lib/catalog/interview-cluster";
import { getSubjectSnapshot } from "@/lib/catalog/topic-bindings";

const interviewTrackFromConspect = (track: CatalogNode): CatalogNode => ({
  ...track,
  id: `int-${track.id}`,
  parentId: "sec-interviews",
  section: "interviews",
  markdownBasename: undefined,
});

const BEHAVIOR_TRACK_NODE: CatalogNode = {
  id: "int-track-behavior",
  parentId: "sec-interviews",
  step: 1,
  segment: "behavior",
  section: "interviews",
  label: { en: "Behavior questions", ru: "Behavior questions" },
  markdownBasename: "0_behavior_questions",
};

/** Interview-only catalog rows not driven by the subject snapshot (none today). */
export const INTERVIEW_EXTRA_TOPIC_NODES: CatalogNode[] = [];

function segmentFromInterviewParentId(parentId: string): string {
  return parentId.slice("int-track-".length);
}

/** Tracks that have at least one interview subject/cluster (or extra topic) under them. */
function interviewTrackSegmentsWithContent(): Set<string> {
  const segments = new Set<string>();

  for (const node of catalogInterviewNodesFromSubjects()) {
    if (node.parentId?.startsWith("int-track-")) {
      segments.add(segmentFromInterviewParentId(node.parentId));
    }
    const fromId = /^int-(?:subj|clu):([^:]+):/.exec(node.id);
    if (fromId) {
      segments.add(fromId[1]!);
    }
  }

  for (const node of INTERVIEW_EXTRA_TOPIC_NODES) {
    if (node.parentId?.startsWith("int-track-")) {
      segments.add(segmentFromInterviewParentId(node.parentId));
    }
  }

  for (const subject of getSubjectSnapshot()) {
    if (interviewClustersForSubject(subject).length > 0) {
      segments.add(subject.track);
    }
  }

  return segments;
}

/** Step-1 tracks under Interviews — same slugs as Conspect where interview content exists. */
export function buildInterviewTrackNodes(): CatalogNode[] {
  const segments = interviewTrackSegmentsWithContent();
  const tracks = CONSPECT_TRACK_NODES.filter((track) =>
    segments.has(track.segment),
  ).map(interviewTrackFromConspect);

  tracks.push(BEHAVIOR_TRACK_NODE);

  return tracks;
}

export const INTERVIEW_TRACK_NODES = buildInterviewTrackNodes();
