import type { MouseEvent } from "react";
import type { SidebarRow } from "@/lib/nav/types";

/** Sticky `top` step; must match rendered row band (`SIDEBAR_ROW_SHELL`). */
export const SIDEBAR_STICKY_ROW_PX = 40;

const SIDEBAR_ROW_IDLE =
  "bg-surface hover:bg-zinc-100 dark:hover:bg-zinc-800/90";
const SIDEBAR_ROW_PATH = "bg-sidebar-path";
const SIDEBAR_ROW_SHELL =
  "flex min-h-[40px] min-w-0 items-start gap-0.5 py-2 transition-colors";

function stickyRowRadiusClass(stickyIndex: number, stackSize: number): string {
  if (stackSize <= 1) return "rounded-md";
  if (stickyIndex === 0) return "rounded-t-md rounded-b-none";
  if (stickyIndex === stackSize - 1) return "rounded-b-md rounded-t-none";
  return "rounded-none";
}

export function rowShellClass(
  active: boolean,
  open: boolean,
  sticky: boolean,
  stickyIndex: number,
  stickyStackSize: number,
): string {
  const radius = sticky
    ? stickyRowRadiusClass(stickyIndex, stickyStackSize)
    : "rounded-md";
  const shell = [SIDEBAR_ROW_SHELL, radius, sticky ? "sticky z-20" : ""];

  if (!active && !open) {
    return [...shell, SIDEBAR_ROW_IDLE].join(" ");
  }

  return [...shell, SIDEBAR_ROW_PATH].join(" ");
}

export function rowLabelClass(step: SidebarRow["step"]): string {
  return [
    "min-w-0 flex-1 text-base leading-snug text-foreground",
    step === 0 ? "font-semibold" : "font-normal",
  ].join(" ");
}

export function sidebarRowStyle(
  visualStep: number,
  sticky: boolean,
  stickyIndex: number | undefined,
): {
  paddingLeft: string;
  top?: string;
  zIndex?: number;
} {
  return {
    paddingLeft: `calc(var(--handbook-sidebar-indent-base, 8px) + var(--handbook-sidebar-indent-step, 12px) * ${visualStep})`,
    ...(sticky && stickyIndex !== undefined
      ? {
          top: `calc(${stickyIndex} * var(--handbook-sidebar-sticky-row-px, ${SIDEBAR_STICKY_ROW_PX}px))`,
          zIndex: 30 - stickyIndex,
        }
      : {}),
  };
}

function isDescendantPath(pathname: string, href: string): boolean {
  return pathname.length > href.length && pathname.startsWith(`${href}/`);
}

export function handleBranchRowClick(
  e: MouseEvent<HTMLAnchorElement>,
  onToggle: (id: string, parentId: string | null) => void,
  id: string,
  parentId: string | null,
  href: string,
  pathname: string,
  step: SidebarRow["step"],
  open: boolean,
): void {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

  if (isDescendantPath(pathname, href)) {
    if (step <= 1) return;
    if (open) {
      e.preventDefault();
      onToggle(id, parentId);
    }
    return;
  }

  if (pathname !== href) return;

  e.preventDefault();
  onToggle(id, parentId);
}
