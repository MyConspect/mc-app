import { isConceptRowId } from "@/lib/nav/row-id";
import { getNavIndexes, sidebarChildrenIndexed } from "@/lib/nav/sidebar-index";
import type { SidebarRow } from "@/lib/nav/types";

/**
 * Policy A — sibling group: prev/next only among concept rows with the same
 * `parentId` (one `grp:` section, or the topic row when concepts are not grouped).
 * See `docs/concept-title-bar-pager.policy.md`.
 */

export type ConceptPagerNeighbor = Pick<SidebarRow, "href" | "label">;

export type ConceptPagerNeighbors = {
  prev?: ConceptPagerNeighbor;
  next?: ConceptPagerNeighbor;
};

/** Prev/next among concept siblings under the same parent row. */
export function conceptPagerNeighbors(
  nodes: SidebarRow[],
  pathname: string,
): ConceptPagerNeighbors {
  const { childIndex, hrefByHref } = getNavIndexes(nodes);
  const current = hrefByHref.get(pathname);
  if (!current || !isConceptRowId(current.id)) {
    return {};
  }

  const linear = sidebarChildrenIndexed(childIndex, current.parentId).filter(
    (row) => isConceptRowId(row.id),
  );
  const index = linear.findIndex((row) => row.href === pathname);
  if (index < 0) {
    return {};
  }

  return {
    prev:
      index > 0
        ? { href: linear[index - 1].href, label: linear[index - 1].label }
        : undefined,
    next:
      index < linear.length - 1
        ? { href: linear[index + 1].href, label: linear[index + 1].label }
        : undefined,
  };
}
