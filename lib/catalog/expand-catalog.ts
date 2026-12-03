import { markdownBasenameForCluster } from "@/lib/catalog/cluster-topic-files";
import { CONSPECT_TRACK_NODES } from "@/lib/catalog/conspect-tracks";
import { catalogInterviewNodesFromSubjects } from "@/lib/catalog/interview-catalog";
import {
  conspectClustersForSubject,
  subjectHasConspectNav,
} from "@/lib/catalog/interview-cluster";
import {
  INTERVIEW_EXTRA_TOPIC_NODES,
  INTERVIEW_TRACK_NODES,
} from "@/lib/catalog/interview-tracks";
import { getSubjectSnapshot } from "@/lib/catalog/topic-bindings";
import type { CatalogNode } from "@/lib/catalog/types";

function trackNodeId(track: string): string {
  return `track-${track}`;
}

function conspectSubjectCountByTrack(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const subject of getSubjectSnapshot()) {
    if (!subjectHasConspectNav(subject)) {
      continue;
    }
    counts.set(subject.track, (counts.get(subject.track) ?? 0) + 1);
  }
  return counts;
}

/**
 * When a track has exactly one subject, clusters attach to the track row so URLs
 * stay `/conspect/{track}/{cluster}` (no redundant subject hop).
 */
function hoistLoneSubject(track: string, counts: Map<string, number>): boolean {
  return (counts.get(track) ?? 0) === 1;
}

/**
 * Lone subject + single markdown cluster → topic lives on the track row (no extra
 * sidebar hop). Concepts use `/conspect/{track}/{conceptId}`.
 */
function attachLoneClusterMarkdownToTrack(
  subject: ReturnType<typeof getSubjectSnapshot>[number],
  clustersUnderTrack: boolean,
  trackTopicMarkdown: Map<string, string>,
): boolean {
  const clusters = conspectClustersForSubject(subject);
  if (!clustersUnderTrack || clusters.length !== 1) {
    return false;
  }
  const cluster = clusters[0]!;
  const markdownBasename =
    cluster.markdownBasename ??
    markdownBasenameForCluster(subject.track, subject.slug, cluster.id);
  if (!markdownBasename) {
    return false;
  }
  trackTopicMarkdown.set(trackNodeId(subject.track), markdownBasename);
  return true;
}

/** Step 2–3 rows from production-shaped subject snapshot (hub pages only unless `markdownBasename` set). */
export function catalogNodesFromSubjects(
  trackTopicMarkdown?: Map<string, string>,
): CatalogNode[] {
  const nodes: CatalogNode[] = [];
  const subjectCounts = conspectSubjectCountByTrack();
  const topicOnTrack = trackTopicMarkdown ?? new Map<string, string>();

  for (const subject of getSubjectSnapshot()) {
    if (!subjectHasConspectNav(subject)) {
      continue;
    }

    const clusters = conspectClustersForSubject(subject);
    const trackId = trackNodeId(subject.track);
    const subjectId = `subj:${subject.track}:${subject.slug}`;
    const clustersUnderTrack = hoistLoneSubject(subject.track, subjectCounts);

    if (!clustersUnderTrack) {
      nodes.push({
        id: subjectId,
        parentId: trackId,
        step: 2,
        segment: subject.slug,
        section: "conspect",
        label: { en: subject.title, ru: subject.title },
        ...(subject.markdownBasename
          ? { markdownBasename: subject.markdownBasename }
          : {}),
      });
    }

    if (
      attachLoneClusterMarkdownToTrack(
        subject,
        clustersUnderTrack,
        topicOnTrack,
      )
    ) {
      continue;
    }

    const clusterParentId = clustersUnderTrack ? trackId : subjectId;
    const seenClusterIds = new Set<string>();
    const clusterNodesBySegment = new Map<string, CatalogNode>();

    for (const cluster of clusters) {
      if (seenClusterIds.has(cluster.id)) {
        continue;
      }
      seenClusterIds.add(cluster.id);

      const clusterId = clustersUnderTrack
        ? `clu:${subject.track}:${cluster.id}`
        : `clu:${subject.track}:${subject.slug}:${cluster.id}`;
      const markdownBasename =
        cluster.markdownBasename ??
        markdownBasenameForCluster(subject.track, subject.slug, cluster.id);

      const node: CatalogNode = {
        id: clusterId,
        parentId: clusterParentId,
        step: 3,
        segment: cluster.id,
        section: "conspect",
        label: { en: cluster.title, ru: cluster.title },
        ...(markdownBasename ? { markdownBasename } : {}),
      };
      nodes.push(node);
      clusterNodesBySegment.set(cluster.id, node);
    }

    for (const cluster of clusters) {
      if (!cluster.navParentSlug) {
        continue;
      }
      const child = clusterNodesBySegment.get(cluster.id);
      const parent = clusterNodesBySegment.get(cluster.navParentSlug);
      if (!child || !parent) {
        throw new Error(
          `catalogNodesFromSubjects: unknown navParentSlug ${cluster.navParentSlug} for cluster ${cluster.id} (${subject.slug})`,
        );
      }
      child.parentId = parent.id;
    }
  }

  return nodes;
}

export function buildPhaseCatalog(): CatalogNode[] {
  const trackTopicMarkdown = new Map<string, string>();
  const subjectNodes = catalogNodesFromSubjects(trackTopicMarkdown);
  const tracks = CONSPECT_TRACK_NODES.map((track) => {
    const markdownBasename = trackTopicMarkdown.get(track.id);
    return markdownBasename ? { ...track, markdownBasename } : track;
  });

  const interviewTrackMarkdown = new Map<string, string>();
  const interviewSubjectNodes = catalogInterviewNodesFromSubjects(
    interviewTrackMarkdown,
  );
  const interviewTracks = INTERVIEW_TRACK_NODES.map((track) => {
    const markdownBasename = interviewTrackMarkdown.get(track.id);
    return markdownBasename ? { ...track, markdownBasename } : track;
  });

  return [
    {
      id: "sec-conspect",
      parentId: null,
      step: 0,
      segment: "conspect",
      section: "conspect",
      label: { en: "Conspect", ru: "Конспект" },
    },
    ...tracks,
    ...subjectNodes,
    {
      id: "sec-interviews",
      parentId: null,
      step: 0,
      segment: "interviews",
      section: "interviews",
      label: { en: "Interviews", ru: "Собеседования" },
    },
    ...interviewTracks,
    ...interviewSubjectNodes,
    ...INTERVIEW_EXTRA_TOPIC_NODES,
  ];
}
