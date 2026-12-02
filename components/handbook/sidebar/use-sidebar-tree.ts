"use client";

import { usePathname } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import {
  breadcrumbChain,
  sidebarChildrenIndexed,
} from "@/lib/nav/sidebar-index";
import {
  collectVisibleSidebarRows,
  expandedIdsFromChain,
  removeExpandedBranch,
  stickyPathIndexFromChain,
} from "@/lib/nav/sidebar-tree";
import { useHandbookNav } from "@/components/handbook/context/handbook-nav-context";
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
};

export function useSidebarTree(): SidebarTreeModel {
  const { nodes, childIndex } = useHandbookNav();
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

  const visibleRows = useMemo(() => {
    if (sectionRootId === null) return [];
    const out: SidebarRow[] = [];
    collectVisibleSidebarRows(childIndex, sectionRootId, expandedForTree, out);
    return out;
  }, [childIndex, sectionRootId, expandedForTree]);

  const onToggle = useCallback(
    (id: string, parentId: string | null) => {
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
    [childIndex],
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
  };
}
