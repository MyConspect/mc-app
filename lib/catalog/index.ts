/** Phase 1 catalog only — expand or replace when porting full tree from `main`. */
export type { CatalogNode, CatalogStep } from "@/lib/catalog/types";
export { markdownBasenameForCluster } from "@/lib/catalog/cluster-topic-files";
export { CONSPECT_TRACK_NODES } from "@/lib/catalog/conspect-tracks";
export {
  conspectClustersForSubject,
  interviewClustersForSubject,
  isInterviewCluster,
  subjectHasConspectNav,
} from "@/lib/catalog/interview-cluster";
export { catalogInterviewNodesFromSubjects } from "@/lib/catalog/interview-catalog";
export {
  INTERVIEW_EXTRA_TOPIC_NODES,
  INTERVIEW_TRACK_NODES,
  buildInterviewTrackNodes,
} from "@/lib/catalog/interview-tracks";
export { buildPhaseCatalog } from "@/lib/catalog/expand-catalog";
export { PHASE1_CATALOG } from "@/lib/catalog/minimal";
export { SUBJECT_SNAPSHOT } from "@/lib/catalog/subjects-snapshot";
export {
  applyTopicBindings,
  getSubjectSnapshot,
  type TopicBinding,
  type TopicBindingsFile,
} from "@/lib/catalog/topic-bindings";

/**
 * Legacy parse link helper — returns undefined so note links stay as written until
 * full catalog maps files to hrefs.
 */
export function hrefForFile(_basename: string): string | undefined {
  return undefined;
}

export function catalogLabel(
  label: { en: string } & Partial<Record<"ru", string>>,
  locale: "en" | "ru",
): string {
  return label[locale] ?? label.en;
}
