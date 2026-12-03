"use client";

import { usePathname } from "next/navigation";
import { useCallback, useDeferredValue, useMemo, useState } from "react";
import {
  breadcrumbChain,
  sidebarChildrenIndexed,
} from "@/lib/nav/sidebar-index";
import {
  matchRowIdsForNotes,
  matchRowIdsForTopics,
  normalizeSearchQuery,
  noteSearchSnippet,
  searchVisibleMatchRows,
} from "@/lib/nav/search-sidebar";
import {
  collectVisibleSidebarRows,
  expandedIdsFromChain,
  removeExpandedBranch,
  stickyPathIndexFromChain,
} from "@/lib/nav/sidebar-tree";
import { useHandbookNav } from "@/components/handbook/context/handbook-nav-context";
import { useHandbookSearch } from "@/components/handbook/context/handbook-search-context";
import { findSectionRootId, sectionFromPathname } from "@/lib/nav/section";
import type { HandbookSection, SidebarRow } from "@/lib/nav/types";

export type SidebarTreeModel = {
  pathname: string;
  rootSection: HandbookSection;
  sectionRootId: string | null;
  visibleRows: SidebarRow[];
  stickyPathIndex: Map<string, number>;
  stickyStackSize: number;
  expandedForTree: Set<string>;
  childIndex: ReturnType<typeof useHandbookNav>["childIndex"];
  onToggle: (id: string, parentId: string | null) => void;
  searching: boolean;
  noteSnippetsByRowId: ReadonlyMap<string, string>;
  searchHighlightQuery: string;
};

export function useSidebarTree(): SidebarTreeModel {
  const { nodes, childIndex, noteSearch } = useHandbookNav();
  const { query, mode } = useHandbookSearch();
  const deferredQuery = useDeferredValue(query);
  const pathname = usePathname();
  const rootSection = sectionFromPathname(pathname);

  const pathChain = useMemo(
    () => breadcrumbChain(nodes, pathname),
    [nodes, pathname],
  );

  const pathExpandedIds = useMemo(
    () => expandedIdsFromChain(pathChain, childIndex),
    [pathChain, childIndex],
  );

  const sectionRootId = useMemo(
    () => findSectionRootId(childIndex, rootSection),
    [childIndex, rootSection],
  );

  const stickyPathIndex = useMemo(() => {
    if (sectionRootId === null) return new Map<string, number>();
    return stickyPathIndexFromChain(pathChain, sectionRootId);
  }, [pathChain, sectionRootId]);

  const stickyStackSize = stickyPathIndex.size;

  const [expandedIds, setExpandedIds] = useState(() => pathExpandedIds);
  const [expansionSnapshot, setExpansionSnapshot] = useState({
    pathname,
    pathExpandedIds,
  });

  const expansionStale =
    expansionSnapshot.pathname !== pathname ||
    expansionSnapshot.pathExpandedIds !== pathExpandedIds;

  let expandedForTree = expandedIds;
  if (expansionStale) {
    setExpansionSnapshot({ pathname, pathExpandedIds });
    setExpandedIds(pathExpandedIds);
    expandedForTree = pathExpandedIds;
  }

  const searching = normalizeSearchQuery(deferredQuery).length > 0;

  const visibleRows = useMemo(() => {
    if (sectionRootId === null) return [];
    if (!searching) {
      const out: SidebarRow[] = [];
      collectVisibleSidebarRows(
        childIndex,
        sectionRootId,
        expandedForTree,
        out,
      );
      return out;
    }
    const matchIds =
      mode === "titles"
        ? matchRowIdsForTopics(nodes, rootSection, deferredQuery)
        : matchRowIdsForNotes(noteSearch, rootSection, deferredQuery);
    return searchVisibleMatchRows(childIndex, sectionRootId, matchIds);
  }, [
    childIndex,
    deferredQuery,
    expandedForTree,
    mode,
    nodes,
    noteSearch,
    rootSection,
    searching,
    sectionRootId,
  ]);

  const noteSnippetsByRowId = useMemo((): ReadonlyMap<string, string> => {
    if (!searching || mode !== "notes") {
      return new Map();
    }
    const q = normalizeSearchQuery(deferredQuery);
    if (q.length === 0) {
      return new Map();
    }
    const map = new Map<string, string>();
    for (const entry of noteSearch) {
      if (entry.section !== rootSection) {
        continue;
      }
      if (!entry.blob.includes(q)) {
        continue;
      }
      const snippet = noteSearchSnippet(entry.bodyBlob, deferredQuery);
      if (snippet.length > 0) {
        map.set(entry.rowId, snippet);
      }
    }
    return map;
  }, [deferredQuery, mode, noteSearch, rootSection, searching]);

  const onToggle = useCallback(
    (id: string, parentId: string | null) => {
      if (searching) {
        return;
      }
      setExpandedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          removeExpandedBranch(next, childIndex, id);
          return next;
        }
        for (const sibling of sidebarChildrenIndexed(childIndex, parentId)) {
          if (sibling.id !== id) {
            removeExpandedBranch(next, childIndex, sibling.id);
          }
        }
        next.add(id);
        return next;
      });
    },
    [childIndex, searching],
  );

  return {
    pathname,
    rootSection,
    sectionRootId,
    visibleRows,
    stickyPathIndex,
    stickyStackSize,
    expandedForTree,
    childIndex,
    onToggle,
    searching,
    noteSnippetsByRowId,
    searchHighlightQuery:
      searching && mode === "notes" ? deferredQuery.trim() : "",
  };
}
