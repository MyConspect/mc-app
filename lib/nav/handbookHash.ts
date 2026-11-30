import { isConceptGroupSectionId } from "./conceptGroupSection";

export type HandbookHashParts = {
  readonly sectionId: string;
  readonly conceptId: string;
};

/** Parse `#…` or bare fragment into markdown group + concept ids. */
export function parseHandbookHashFragment(raw: string): HandbookHashParts {
  const trimmed = raw.replace(/^#/, "").trim();
  if (!trimmed) {
    return { sectionId: "", conceptId: "" };
  }
  const slash = trimmed.indexOf("/");
  if (slash > 0) {
    const head = trimmed.slice(0, slash);
    const tail = trimmed.slice(slash + 1);
    if (isConceptGroupSectionId(head) && tail.length > 0) {
      return { sectionId: head, conceptId: tail };
    }
  }
  if (isConceptGroupSectionId(trimmed)) {
    return { sectionId: trimmed, conceptId: "" };
  }
  return { sectionId: "", conceptId: trimmed };
}

/** Fragment body (no `#`) for history / anchors. */
export function handbookHashFragmentBody(
  sectionId: string,
  conceptId: string,
): string {
  if (sectionId && conceptId) {
    return `${sectionId}/${conceptId}`;
  }
  if (conceptId) {
    return conceptId;
  }
  if (sectionId) {
    return sectionId;
  }
  return "";
}

export function formatHandbookHash(
  sectionId: string,
  conceptId: string,
): string {
  const body = handbookHashFragmentBody(sectionId, conceptId);
  return body ? `#${body}` : "";
}