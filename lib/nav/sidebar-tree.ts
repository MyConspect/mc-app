import { sidebarChildrenIndexed } from "@/lib/nav/sidebar-index";
import type { SidebarRow } from "@/lib/nav/types";

/** Branch row ids that must show expanded chevrons for a flat visible list. */
export function branchParentIdsForVisibleRows(
  visibleRows: SidebarRow[],
  idById: Map<string, SidebarRow>,
): Set<string> {
  const parentIds = new Set<string>();
  for (const row of visibleRows) {
    let parentId = row.parentId;
    while (parentId) {
      parentIds.add(parentId);
      parentId = idById.get(parentId)?.parentId ?? null;
    }
  }
  return parentIds;
}

/** Branch rows on the pathname chain that should start expanded. */
export function expandedIdsFromChain(
  pathChain: SidebarRow[],
  childIndex: Map<string | null, SidebarRow[]>,
): Set<string> {
  const ids = new Set<string>();
  for (const row of pathChain) {
    if (sidebarChildrenIndexed(childIndex, row.id).length > 0) {
      ids.add(row.id);
    }
  }
  return ids;
}

/** Sticky stack index per row id (excludes section root). */
export function stickyPathIndexFromChain(
  pathChain: SidebarRow[],
  sectionRootId: string,
): Map<string, number> {
  const indexById = new Map<string, number>();
  let index = 0;
  for (const row of pathChain) {
    if (row.id === sectionRootId) continue;
    indexById.set(row.id, index);
    index += 1;
  }
  return indexById;
}

function descendantBranchIds(
  childIndex: Map<string | null, SidebarRow[]>,
  rootId: string,
): string[] {
  const out: string[] = [];
  const stack = [rootId];
  while (stack.length > 0) {
    const id = stack.pop()!;
    for (const child of sidebarChildrenIndexed(childIndex, id)) {
      if (sidebarChildrenIndexed(childIndex, child.id).length > 0) {
        out.push(child.id);
        stack.push(child.id);
      }
    }
  }
  return out;
}

export function removeExpandedBranch(
  expanded: Set<string>,
  childIndex: Map<string | null, SidebarRow[]>,
  branchRootId: string,
) {
  expanded.delete(branchRootId);
  for (const id of descendantBranchIds(childIndex, branchRootId)) {
    expanded.delete(id);
  }
}

/** Depth-first visible rows under `parentId` given `expandedIds`. */
export function collectVisibleSidebarRows(
  childIndex: Map<string | null, SidebarRow[]>,
  parentId: string,
  expandedIds: Set<string>,
  out: SidebarRow[],
) {
  for (const row of sidebarChildrenIndexed(childIndex, parentId)) {
    out.push(row);
    if (
      expandedIds.has(row.id) &&
      sidebarChildrenIndexed(childIndex, row.id).length > 0
    ) {
      collectVisibleSidebarRows(childIndex, row.id, expandedIds, out);
    }
  }
}
