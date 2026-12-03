import { buildSearchBlobById } from "@/lib/nav/search-sidebar";
import { isConceptRowId } from "@/lib/nav/row-id";
import type { HandbookSection, SidebarRow } from "@/lib/nav/types";

export type NavIndexes = {
  childIndex: Map<string | null, SidebarRow[]>;
  idById: Map<string, SidebarRow>;
  hrefByHref: Map<string, SidebarRow>;
  searchBlobById: Map<string, string>;
};

const navIndexesCache = new WeakMap<SidebarRow[], NavIndexes>();

function buildChildIndexUncached(
  nodes: SidebarRow[],
): Map<string | null, SidebarRow[]> {
  const index = new Map<string | null, SidebarRow[]>();
  for (const node of nodes) {
    const key = node.parentId;
    const list = index.get(key);
    if (list) list.push(node);
    else index.set(key, [node]);
  }
  return index;
}

/** Cached id / href / parent→children indexes for a stable `nodes` reference. */
export function getNavIndexes(nodes: SidebarRow[]): NavIndexes {
  let indexes = navIndexesCache.get(nodes);
  if (!indexes) {
    const idById = new Map(nodes.map((n) => [n.id, n]));
    indexes = {
      childIndex: buildChildIndexUncached(nodes),
      idById,
      hrefByHref: new Map(nodes.map((n) => [n.href, n])),
      searchBlobById: buildSearchBlobById(nodes, idById),
    };
    navIndexesCache.set(nodes, indexes);
  }
  return indexes;
}

/** parentId → child rows (build once for large lists). */
export function buildChildrenIndex(
  nodes: SidebarRow[],
): Map<string | null, SidebarRow[]> {
  return getNavIndexes(nodes).childIndex;
}

export function sidebarChildren(
  nodes: SidebarRow[],
  parentId: string | null,
): SidebarRow[] {
  return nodes.filter((n) => n.parentId === parentId);
}

export function sidebarChildrenIndexed(
  index: Map<string | null, SidebarRow[]>,
  parentId: string | null,
): SidebarRow[] {
  return index.get(parentId) ?? [];
}

/** Leaf concept rows under a nav branch (for hub list counts). */
export function countDescendantConcepts(
  childIndex: Map<string | null, SidebarRow[]>,
  rowId: string,
): number {
  let count = 0;
  const stack = [...sidebarChildrenIndexed(childIndex, rowId)];
  while (stack.length > 0) {
    const node = stack.pop()!;
    if (isConceptRowId(node.id)) {
      count += 1;
    } else {
      stack.push(...sidebarChildrenIndexed(childIndex, node.id));
    }
  }
  return count;
}

export function resolveHandbookSection(
  nodes: SidebarRow[],
  nodeId: string,
): HandbookSection | undefined {
  return getNavIndexes(nodes).idById.get(nodeId)?.section;
}

/** Rows for one handbook section (sidebar/search filters). */
export function rowsInSection(
  nodes: SidebarRow[],
  section: HandbookSection,
): SidebarRow[] {
  return nodes.filter((n) => n.section === section);
}

/** Active sidebar row: pathname match only (no hash). */
export function findRowByHref(
  nodes: SidebarRow[],
  pathname: string,
): SidebarRow | undefined {
  return getNavIndexes(nodes).hrefByHref.get(pathname);
}

/** Crumb trail root → leaf; labels are this locale’s nav build. */
export function breadcrumbChain(
  nodes: SidebarRow[],
  pathname: string,
): SidebarRow[] {
  const leaf = findRowByHref(nodes, pathname);
  if (!leaf) return [];

  const idMap = getNavIndexes(nodes).idById;
  const chain: SidebarRow[] = [];
  let current: SidebarRow | undefined = leaf;
  while (current) {
    chain.unshift(current);
    current = current.parentId ? idMap.get(current.parentId) : undefined;
  }
  return chain;
}

const SECTION_HUB_PATHS = new Set(["/conspect", "/interviews"]);

/** Main-column crumbs: section hub = one row; deeper paths omit step-0 section. */
export function mainBreadcrumbChain(
  nodes: SidebarRow[],
  pathname: string,
): SidebarRow[] {
  const chain = breadcrumbChain(nodes, pathname);
  if (chain.length === 0) return [];

  if (SECTION_HUB_PATHS.has(pathname)) return chain;

  return chain.filter((row) => row.parentId !== null);
}
