import { isConceptGroupSectionId } from "./conceptGroupSection";
import { resolveConceptId } from "./conceptHash";
import { parseHandbookHashFragment } from "./handbookHash";
import { hashIdFrom } from "./navUtils";

export type HandbookConceptSources = {
  readonly pendingHash?: string;
  readonly locationHash?: string;
  readonly pathConceptId?: string;
  readonly domConceptId?: string;
  readonly activeConceptId?: string;
  readonly bootConceptId?: string;
};

/** Normalize a URL hash, bare id, or `dataset.conceptHash` value to a concept id. */
export function conceptIdFromFragment(
  hashOrId: string,
  concepts: readonly { readonly id: string }[],
): string {
  if (!hashOrId) {
    return "";
  }
  const fragment = hashOrId.includes("#")
    ? hashOrId
    : `#${hashOrId}`;
  const raw = hashIdFrom(fragment);
  if (!raw) {
    return "";
  }
  const { sectionId, conceptId } = parseHandbookHashFragment(raw);
  const id = conceptId || (isConceptGroupSectionId(raw) ? "" : raw);
  if (!id || isConceptGroupSectionId(id)) {
    return "";
  }
  if (sectionId && !conceptId && isConceptGroupSectionId(sectionId)) {
    return "";
  }
  return resolveConceptId(id, concepts) || id;
}

export function readDomHandbookConceptId(): string {
  if (typeof document === "undefined") {
    return "";
  }
  return document.documentElement.dataset.conceptHash ?? "";
}

/**
 * Pick the concept id that should drive main content for the current navigation
 * state. Pending hash wins over committed React state (sidebar optimistic hop).
 * Do not read `document` or `window` here — boot `data-concept-hash` is for CSS
 * only; hashes come from props / `useSyncExternalStore` so SSR matches hydration.
 */
export function resolveHandbookConceptId(
  concepts: readonly { readonly id: string }[],
  sources: HandbookConceptSources,
): string {
  const pending = conceptIdFromFragment(sources.pendingHash ?? "", concepts);
  const path = sources.pathConceptId?.trim() ?? "";
  const pathResolved = path ? resolveConceptId(path, concepts) || path : "";
  const location = conceptIdFromFragment(sources.locationHash ?? "", concepts);
  const dom = conceptIdFromFragment(sources.domConceptId ?? "", concepts);
  const active = sources.activeConceptId?.trim() ?? "";
  const boot = sources.bootConceptId?.trim() ?? "";
  const raw =
    pending || pathResolved || location || dom || active || boot;
  return resolveConceptId(raw, concepts) || raw;
}