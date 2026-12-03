"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useHandbookNav } from "@/components/handbook/context/handbook-nav-context";
import { HandbookSidebarAside } from "@/components/handbook/shell/handbook-sidebar-aside";
import { useHandbookMobileSidebar } from "@/components/handbook/shell/handbook-mobile-sidebar-context";
import { findRowByHref, sidebarChildrenIndexed } from "@/lib/nav/sidebar-index";

function CloseSidebarOnLeafNavigate() {
  const pathname = usePathname();
  const { closeSidebar } = useHandbookMobileSidebar();
  const { nodes, childIndex } = useHandbookNav();

  useEffect(() => {
    const row = findRowByHref(nodes, pathname);
    if (!row) return;
    if (sidebarChildrenIndexed(childIndex, row.id).length > 0) return;
    closeSidebar();
  }, [pathname, closeSidebar, nodes, childIndex]);

  return null;
}

export function HandbookMobileSidebarDrawer() {
  const { open, closeSidebar } = useHandbookMobileSidebar();

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeSidebar();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeSidebar]);

  if (!open) {
    return <CloseSidebarOnLeafNavigate />;
  }

  return (
    <>
      <CloseSidebarOnLeafNavigate />
      <div
        className="fixed inset-x-0 bottom-0 top-[56px] z-40 bg-surface md:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
      >
        <HandbookSidebarAside
          id="handbook-mobile-sidebar"
          layout="mobile"
          className="h-full border-0"
        />
      </div>
    </>
  );
}
