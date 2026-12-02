"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MouseEvent,
} from "react";
import {
  breadcrumbChain,
  sidebarChildrenIndexed,
} from "@/lib/nav/sidebar-index";
import { useHandbookNav } from "@/components/nav/handbook-nav-context";
import { sectionFromPathname } from "@/components/nav/sidebar-section-switcher";
import type { SidebarRow } from "@/lib/nav/types";

function expandedOnPath(
  nodes: SidebarRow[],
  childIndex: Map<string | null, SidebarRow[]>,
  pathname: string,
): Set<string> {
  const ids = new Set<string>();
  for (const row of breadcrumbChain(nodes, pathname)) {
    if (sidebarChildrenIndexed(childIndex, row.id).length > 0) {
      ids.add(row.id);
    }
  }
  return ids;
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

function removeBranch(
  expanded: Set<string>,
  childIndex: Map<string | null, SidebarRow[]>,
  branchRootId: string,
) {
  expanded.delete(branchRootId);
  for (const id of descendantBranchIds(childIndex, branchRootId)) {
    expanded.delete(id);
  }
}

function collectVisibleRows(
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
      collectVisibleRows(childIndex, row.id, expandedIds, out);
    }
  }
}

function SidebarChevron({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      aria-hidden
      className={[
        "shrink-0 text-zinc-500 transition-transform",
        open ? "rotate-90" : "",
      ].join(" ")}
    >
      <path
        fill="currentColor"
        d="M6.22 4.22a.75.75 0 0 1 1.06 0L11 8.94a.75.75 0 0 1 0 1.12L7.28 13.78a.75.75 0 1 1-1.06-1.06L9.19 9 6.22 6.06a.75.75 0 0 1 0-1.06Z"
      />
    </svg>
  );
}

const SIDEBAR_ROW_HIGHLIGHT = "bg-[rgb(254,252,232)]";
/** Match `SIDEBAR_ROW_SHELL` (min-height + vertical padding). */
const SIDEBAR_STICKY_ROW_PX = 40;
const SIDEBAR_ROW_SHELL =
  "flex min-h-[40px] min-w-0 items-center gap-0.5 py-2 transition-colors";

function buildStickyPathIndex(
  nodes: SidebarRow[],
  pathname: string,
  sectionRootId: string,
): Map<string, number> {
  const indexById = new Map<string, number>();
  let index = 0;
  for (const row of breadcrumbChain(nodes, pathname)) {
    if (row.id === sectionRootId) continue;
    indexById.set(row.id, index);
    index += 1;
  }
  return indexById;
}

function stickyRowRadiusClass(stickyIndex: number, stackSize: number): string {
  if (stackSize <= 1) return "rounded-md";
  if (stickyIndex === 0) return "rounded-t-md rounded-b-none";
  if (stickyIndex === stackSize - 1) return "rounded-b-md rounded-t-none";
  return "rounded-none";
}

function rowShellClass(
  active: boolean,
  open: boolean,
  sticky: boolean,
  stickyIndex: number,
  stickyStackSize: number,
) {
  const highlighted = active || open;
  const radius = sticky
    ? stickyRowRadiusClass(stickyIndex, stickyStackSize)
    : "rounded-md";
  return [
    SIDEBAR_ROW_SHELL,
    radius,
    sticky ? "sticky z-20" : "",
    highlighted ? SIDEBAR_ROW_HIGHLIGHT : "bg-white hover:bg-zinc-100",
  ].join(" ");
}

function rowLabelClass(step: SidebarRow["step"]) {
  return [
    "min-w-0 flex-1 text-base leading-snug text-foreground",
    step === 0 ? "font-semibold" : "font-normal",
  ].join(" ");
}

function branchRowClick(
  e: MouseEvent<HTMLAnchorElement>,
  onToggle: (id: string, parentId: string | null) => void,
  id: string,
  parentId: string | null,
  href: string,
  pathname: string,
) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (pathname !== href) return;
  e.preventDefault();
  onToggle(id, parentId);
}

export function Sidebar() {
  const { nodes, childIndex } = useHandbookNav();
  const pathname = usePathname();
  const rootSection = sectionFromPathname(pathname);

  const sectionRootId = useMemo(() => {
    const roots = sidebarChildrenIndexed(childIndex, null);
    return roots.find((row) => row.section === rootSection)?.id ?? null;
  }, [childIndex, rootSection]);

  const stickyPathIndex = useMemo(() => {
    if (sectionRootId === null) return new Map<string, number>();
    return buildStickyPathIndex(nodes, pathname, sectionRootId);
  }, [nodes, pathname, sectionRootId]);

  const stickyStackSize = stickyPathIndex.size;

  const [expandedIds, setExpandedIds] = useState(() =>
    expandedOnPath(nodes, childIndex, pathname),
  );

  useEffect(() => {
    setExpandedIds(expandedOnPath(nodes, childIndex, pathname));
  }, [pathname, nodes, childIndex]);

  const visibleRows = useMemo(() => {
    if (sectionRootId === null) return [];
    const out: SidebarRow[] = [];
    collectVisibleRows(childIndex, sectionRootId, expandedIds, out);
    return out;
  }, [childIndex, sectionRootId, expandedIds]);

  const onToggle = useCallback(
    (id: string, parentId: string | null) => {
      setExpandedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          removeBranch(next, childIndex, id);
          return next;
        }
        for (const sibling of sidebarChildrenIndexed(childIndex, parentId)) {
          if (sibling.id !== id) {
            removeBranch(next, childIndex, sibling.id);
          }
        }
        next.add(id);
        return next;
      });
    },
    [childIndex],
  );

  if (sectionRootId === null) return null;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div
        id="handbook-nav-aside"
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain px-3"
      >
        <div className="h-2 shrink-0" aria-hidden />
        <nav aria-label="Handbook">
          <ul className="flex flex-col gap-0">
            {visibleRows.map((row) => {
              const active = pathname === row.href;
              const hasChildren =
                sidebarChildrenIndexed(childIndex, row.id).length > 0;
              const open = expandedIds.has(row.id);
              const visualStep = Math.max(0, row.step - 1);
              const stickyIndex = stickyPathIndex.get(row.id);
              const sticky = stickyIndex !== undefined;
              const style = {
                paddingLeft: 8 + visualStep * 12,
                ...(sticky
                  ? {
                      top: stickyIndex * SIDEBAR_STICKY_ROW_PX,
                      zIndex: 30 - stickyIndex,
                    }
                  : {}),
              };

              return (
                <li key={row.id} className="contents">
                  {hasChildren ? (
                    <Link
                      href={row.href}
                      aria-expanded={open}
                      onClick={(e) =>
                        branchRowClick(
                          e,
                          onToggle,
                          row.id,
                          row.parentId,
                          row.href,
                          pathname,
                        )
                      }
                      className={[
                        rowShellClass(
                          active,
                          open,
                          sticky,
                          stickyIndex ?? 0,
                          stickyStackSize,
                        ),
                        "pr-2",
                      ].join(" ")}
                      style={style}
                    >
                      <span className="flex shrink-0 cursor-default items-center pl-0.5">
                        <SidebarChevron open={open} />
                      </span>
                      <span className={rowLabelClass(row.step)}>
                        {row.label}
                      </span>
                    </Link>
                  ) : (
                    <Link
                      href={row.href}
                      className={[
                        rowShellClass(
                          active,
                          false,
                          sticky,
                          stickyIndex ?? 0,
                          stickyStackSize,
                        ),
                        rowLabelClass(row.step),
                        "pr-2",
                      ].join(" ")}
                      style={style}
                    >
                      {row.label}
                    </Link>
                  )}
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
