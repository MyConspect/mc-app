import { isConceptGroupSectionId } from "./conceptGroupSection";
import { resolveNavConceptId } from "./conceptHash";
import { parseHandbookHashFragment } from "./handbookHash";

/**
 * Hash fragment id for sidebar highlights and fold matching.
 * Section dom ids must not be fuzzy-resolved to unrelated concept ids.
 */
export function activeNavHashId(
  rawFragmentId: string,
  topicConcepts: readonly { readonly id: string }[] | null | undefined,
): string {
  if (!rawFragmentId) {
    return "";
  }
  const { sectionId, conceptId } = parseHandbookHashFragment(rawFragmentId);
  if (sectionId && isConceptGroupSectionId(sectionId) && !conceptId) {
    return sectionId;
  }
  const conceptRaw = conceptId || rawFragmentId;
  if (isConceptGroupSectionId(conceptRaw)) {
    return conceptRaw;
  }
  const resolved = topicConcepts
    ? resolveNavConceptId(conceptRaw, topicConcepts)
    : "";
  return resolved || conceptRaw;
}