import { joinHref } from "@/lib/nav/href";
import type { SidebarRow, SidebarStep } from "@/lib/nav/types";

const MAX_SIDEBAR_STEP = 5;

function clampSidebarStep(depth: number): SidebarStep {
  return Math.min(MAX_SIDEBAR_STEP, Math.max(0, depth)) as SidebarStep;
}

/** Tree depth from `parentId` (0 = section root). Catalog tier may differ after hoist. */
export function renumberDraftSteps(
  drafts: SidebarRowDraft[],
): SidebarRowDraft[] {
  const stepById = new Map<string, number>();

  let progress = true;
  while (progress) {
    progress = false;
    for (const draft of drafts) {
      if (stepById.has(draft.id)) {
        continue;
      }
      if (draft.parentId === null) {
        stepById.set(draft.id, 0);
        progress = true;
        continue;
      }
      const parentStep = stepById.get(draft.parentId);
      if (parentStep === undefined) {
        continue;
      }
      stepById.set(draft.id, parentStep + 1);
      progress = true;
    }
  }

  return drafts.map((draft) => {
    const depth = stepById.get(draft.id);
    if (depth === undefined) {
      throw new Error(
        `renumberDraftSteps: unresolved parent chain for ${draft.id}`,
      );
    }
    return { ...draft, step: clampSidebarStep(depth) };
  });
}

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
  const renumbered = renumberDraftSteps(drafts);
  const hrefById = new Map<string, string>();
  const sorted = [...renumbered].sort((a, b) => a.step - b.step);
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
