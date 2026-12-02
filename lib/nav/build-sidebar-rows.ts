import { joinHref } from "@/lib/nav/href";
import type { SidebarRow } from "@/lib/nav/types";

/** Row without `href` — builder sets it from `segment` + parent chain. */
export type SidebarRowDraft = Omit<SidebarRow, "href"> & {
  /** URL segment appended to parent `href` (single segment, no slashes). */
  segment: string;
};

/**
 * Build `SidebarRow[]` with full-trail `href`s. Drafts must be ordered by
 * increasing `step` (parents before children).
 */
export function materializeSidebarRows(
  drafts: SidebarRowDraft[],
): SidebarRow[] {
  const hrefById = new Map<string, string>();
  const sorted = [...drafts].sort((a, b) => a.step - b.step);
  const rows: SidebarRow[] = [];

  for (const draft of sorted) {
    let parentHref: string | null = null;
    if (draft.parentId !== null) {
      const parent = hrefById.get(draft.parentId);
      if (parent === undefined) {
        throw new Error(
          `materializeSidebarRows: unknown or out-of-order parent ${draft.parentId} for ${draft.id}`,
        );
      }
      parentHref = parent;
    }

    const href = joinHref(parentHref, draft.segment);

    hrefById.set(draft.id, href);
    rows.push({
      id: draft.id,
      step: draft.step,
      label: draft.label,
      parentId: draft.parentId,
      section: draft.section,
      href,
    });
  }

  return rows;
}
