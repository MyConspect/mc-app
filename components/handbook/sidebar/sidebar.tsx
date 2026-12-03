"use client";

import { useRef } from "react";
import { useSidebarScroll } from "@/components/handbook/sidebar/use-sidebar-scroll";
import { useSidebarTree } from "@/components/handbook/sidebar/use-sidebar-tree";
import { SidebarNavRow } from "@/components/handbook/sidebar/sidebar-row";

export function Sidebar() {
  const {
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
    searchHighlightQuery,
  } = useSidebarTree();

  const asideRef = useRef<HTMLDivElement>(null);
  const activeRowRef = useRef<HTMLAnchorElement | null>(null);

  useSidebarScroll(
    { asideRef, activeRowRef },
    rootSection,
    pathname,
    visibleRows,
  );

  if (sectionRootId === null) {
    return <div className="min-h-0 flex-1" aria-hidden />;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div
        ref={asideRef}
        id="handbook-nav-aside"
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain px-3"
      >
        <div className="h-2 shrink-0" aria-hidden />
        <nav aria-label={searching ? "Search results" : "Handbook"}>
          <ul className="flex flex-col gap-0">
            {visibleRows.map((row) => {
              const active = pathname === row.href;
              const open = searching ? false : expandedForTree.has(row.id);
              const pathHighlight = searching
                ? active
                : active || expandedForTree.has(row.id);
              const stickyIndex = stickyPathIndex.get(row.id);
              const sticky = !searching && stickyIndex !== undefined;

              return (
                <li key={row.id} className="contents">
                  <SidebarNavRow
                    row={row}
                    pathname={pathname}
                    childIndex={childIndex}
                    open={open}
                    pathHighlight={pathHighlight}
                    active={active}
                    sticky={sticky}
                    stickyIndex={stickyIndex}
                    stickyStackSize={stickyStackSize}
                    activeRowRef={activeRowRef}
                    onToggle={onToggle}
                    flatSearch={searching}
                    noteSnippet={noteSnippetsByRowId.get(row.id)}
                    searchHighlightQuery={searchHighlightQuery}
                  />
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="h-4 shrink-0" aria-hidden />
      </div>
    </div>
  );
}
