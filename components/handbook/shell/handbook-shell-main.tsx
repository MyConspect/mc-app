"use client";

import { HandbookBreadcrumbs } from "@/components/handbook/breadcrumbs/handbook-breadcrumbs";
import { HandbookSidebarAside } from "@/components/handbook/shell/handbook-sidebar-aside";
import { useHandbookSidebarCollapse } from "@/components/handbook/shell/handbook-sidebar-collapse-context";
import { SidebarCollapseToggle } from "@/components/handbook/sidebar/sidebar-collapse-toggle";

const shellTransition =
  "transition-[width] duration-200 ease-out motion-reduce:transition-none";

export function HandbookShellMain({ children }: { children: React.ReactNode }) {
  const { pinnedCollapsed, hoverOpen, setHoverOpen } =
    useHandbookSidebarCollapse();

  const sidebarExpanded = !pinnedCollapsed || hoverOpen;
  const sidebarWidth = sidebarExpanded
    ? "var(--handbook-sidebar-width)"
    : "var(--handbook-sidebar-collapsed-rail)";

  return (
    <div className="relative flex min-h-0 flex-1 items-stretch overflow-x-visible overflow-y-hidden">
      <div
        style={{ width: sidebarWidth }}
        className={[
          "hidden h-full min-h-0 shrink-0 self-stretch overflow-hidden border-r border-border md:flex md:flex-col",
          shellTransition,
          pinnedCollapsed && !hoverOpen
            ? "handbook-sidebar-collapsed-rail bg-background"
            : "bg-surface",
          pinnedCollapsed && hoverOpen ? "shadow-lg" : "",
        ].join(" ")}
        onMouseEnter={() => {
          if (pinnedCollapsed) setHoverOpen(true);
        }}
        onMouseLeave={() => {
          if (pinnedCollapsed) setHoverOpen(false);
        }}
      >
        <div className="relative min-h-0 w-full flex-1 overflow-hidden">
          <HandbookSidebarAside
            id="handbook-desktop-sidebar"
            collapsed={pinnedCollapsed && !hoverOpen}
            className={[
              "flex h-full w-[var(--handbook-sidebar-width)] border-r-0",
              pinnedCollapsed && !hoverOpen ? "opacity-0" : "",
            ].join(" ")}
          />
          {pinnedCollapsed && !hoverOpen ? (
            <div
              className="handbook-sidebar-collapsed-rail pointer-events-none absolute inset-0 z-40 bg-background"
              aria-hidden
            />
          ) : null}
        </div>
      </div>

      <SidebarCollapseToggle
        className="absolute top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-200 ease-out motion-reduce:transition-none"
        style={{ left: sidebarWidth }}
      />

      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <div className="flex h-[46px] min-w-0 shrink-0 items-center border-b border-border px-[18px] py-1.5">
          <HandbookBreadcrumbs />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-[18px]">
          {children}
        </div>
      </main>
    </div>
  );
}
