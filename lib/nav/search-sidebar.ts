import { sidebarChildrenIndexed } from "@/lib/nav/sidebar-index";
import type { HandbookSection, SidebarRow } from "@/lib/nav/types";

export type NoteSearchEntry = {
  readonly rowId: string;
  readonly href: string;
  readonly section: HandbookSection;
  /** Title + body — used for matching. */
  readonly blob: string;
  /** Note body text only — used for sidebar snippets in Notes mode. */
  readonly bodyBlob: string;
};

const NOTE_SNIPPET_RADIUS = 48;

/** Excerpt around the first query hit in note body (Notes sidebar). */
export function noteSearchSnippet(bodyBlob: string, query: string): string {
  const q = normalizeSearchQuery(query);
  if (!q || bodyBlob.length === 0) {
    return "";
  }
  const idx = bodyBlob.indexOf(q);
  if (idx === -1) {
    return "";
  }
  const start = Math.max(0, idx - NOTE_SNIPPET_RADIUS);
  const end = Math.min(bodyBlob.length, idx + q.length + NOTE_SNIPPET_RADIUS);
  let excerpt = bodyBlob.slice(start, end).replace(/\s+/g, " ").trim();
  if (start > 0) {
    excerpt = `…${excerpt}`;
  }
  if (end < bodyBlob.length) {
    excerpt = `${excerpt}…`;
  }
  return excerpt;
}

export function normalizeSearchQuery(query: string): string {
  return query.trim().toLowerCase();
}

/** Lowercase ancestor labels + this row’s label (root → leaf). */
export function buildSearchBlobById(
  nodes: SidebarRow[],
  idById: Map<string, SidebarRow>,
): Map<string, string> {
  const blobs = new Map<string, string>();
  for (const node of nodes) {
    const labels: string[] = [];
    let current: SidebarRow | undefined = node;
    while (current) {
      labels.unshift(current.label);
      current = current.parentId ? idById.get(current.parentId) : undefined;
    }
    blobs.set(node.id, labels.join(" ").toLowerCase());
  }
  return blobs;
}

export function matchRowIdsForTopics(
  rows: SidebarRow[],
  section: HandbookSection,
  query: string,
): Set<string> {
  const q = normalizeSearchQuery(query);
  const matchIds = new Set<string>();
  if (q.length === 0) {
    return matchIds;
  }
  for (const row of rows) {
    if (row.section !== section) {
      continue;
    }
    if (row.label.toLowerCase().includes(q)) {
      matchIds.add(row.id);
    }
  }
  return matchIds;
}

export function matchRowIdsForNotes(
  entries: readonly NoteSearchEntry[],
  section: HandbookSection,
  query: string,
): Set<string> {
  const q = normalizeSearchQuery(query);
  const matchIds = new Set<string>();
  if (q.length === 0) {
    return matchIds;
  }
  for (const entry of entries) {
    if (entry.section !== section) {
      continue;
    }
    if (entry.blob.includes(q)) {
      matchIds.add(entry.rowId);
    }
  }
  return matchIds;
}

function fillKeepSubtree(
  childIndex: Map<string | null, SidebarRow[]>,
  id: string,
  matchIds: Set<string>,
  keep: Map<string, boolean>,
): boolean {
  const children = sidebarChildrenIndexed(childIndex, id);
  let childKeeps = false;
  for (const child of children) {
    if (fillKeepSubtree(childIndex, child.id, matchIds, keep)) {
      childKeeps = true;
    }
  }
  const self = matchIds.has(id);
  const nodeKeep = self || childKeeps;
  keep.set(id, nodeKeep);
  return nodeKeep;
}

function collectSearchVisibleRows(
  childIndex: Map<string | null, SidebarRow[]>,
  parentId: string,
  keep: Map<string, boolean>,
  out: SidebarRow[],
): void {
  for (const child of sidebarChildrenIndexed(childIndex, parentId)) {
    if (!keep.get(child.id)) {
      continue;
    }
    out.push(child);
    if (sidebarChildrenIndexed(childIndex, child.id).length > 0) {
      collectSearchVisibleRows(childIndex, child.id, keep, out);
    }
  }
}

/** Depth-first visible rows under `sectionRootId` for search hits + ancestors. */
export function searchVisibleRows(
  childIndex: Map<string | null, SidebarRow[]>,
  sectionRootId: string,
  matchIds: Set<string>,
): SidebarRow[] {
  const keep = new Map<string, boolean>();
  fillKeepSubtree(childIndex, sectionRootId, matchIds, keep);
  const out: SidebarRow[] = [];
  collectSearchVisibleRows(childIndex, sectionRootId, keep, out);
  return out;
}

function subtreeHasMatch(
  childIndex: Map<string | null, SidebarRow[]>,
  id: string,
  matchIds: Set<string>,
): boolean {
  if (matchIds.has(id)) {
    return true;
  }
  for (const child of sidebarChildrenIndexed(childIndex, id)) {
    if (subtreeHasMatch(childIndex, child.id, matchIds)) {
      return true;
    }
  }
  return false;
}

function collectMatchRowsOnly(
  childIndex: Map<string | null, SidebarRow[]>,
  parentId: string,
  matchIds: Set<string>,
  out: SidebarRow[],
): void {
  for (const child of sidebarChildrenIndexed(childIndex, parentId)) {
    if (!subtreeHasMatch(childIndex, child.id, matchIds)) {
      continue;
    }
    if (matchIds.has(child.id)) {
      out.push(child);
    }
    collectMatchRowsOnly(childIndex, child.id, matchIds, out);
  }
}

/** Sidebar search: matching rows only (no ancestor steps unless they match). */
export function searchVisibleMatchRows(
  childIndex: Map<string | null, SidebarRow[]>,
  sectionRootId: string,
  matchIds: Set<string>,
): SidebarRow[] {
  const out: SidebarRow[] = [];
  collectMatchRowsOnly(childIndex, sectionRootId, matchIds, out);
  return out;
}
