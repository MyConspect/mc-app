"use client";

import { SidebarCollapseToggle } from "@/components/handbook/sidebar/sidebar-collapse-toggle";

export const sidebarCollapseHandleAnchorClass =
  "pointer-events-none absolute top-1/2 z-[80] hidden w-0 -translate-y-1/2 md:block";

/** Anchor sits on the sidebar border; button centered on that line. */
export function SidebarCollapseHandle() {
  return (
    <div
      className="pointer-events-auto absolute top-0 left-0 -translate-x-1/2 transition-transform duration-200 ease-out motion-reduce:transition-none"
      data-sidebar-collapse-handle
    >
      <SidebarCollapseToggle />
    </div>
  );
}
