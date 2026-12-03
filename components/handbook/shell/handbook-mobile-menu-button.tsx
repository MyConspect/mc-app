"use client";

import { MenuIcon } from "@/components/assets/icons/menu";
import { useHandbookMobileSidebar } from "@/components/handbook/shell/handbook-mobile-sidebar-context";
import { handbookIconButtonClass } from "@/components/ui/handbook-icon-button";

export function HandbookMobileMenuButton() {
  const { open, toggleSidebar } = useHandbookMobileSidebar();

  return (
    <button
      type="button"
      className={`${handbookIconButtonClass} md:hidden`}
      onClick={toggleSidebar}
      aria-label={open ? "Close navigation menu" : "Open navigation menu"}
      aria-expanded={open}
      aria-controls="handbook-mobile-sidebar"
    >
      <MenuIcon />
    </button>
  );
}
