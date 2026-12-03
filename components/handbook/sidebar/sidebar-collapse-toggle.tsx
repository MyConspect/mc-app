"use client";

import { SidebarPanelToggleIcon } from "@/components/assets/icons/sidebar-panel-toggle";
import { useHandbookSidebarCollapse } from "@/components/handbook/shell/handbook-sidebar-collapse-context";

const toggleBaseClass =
  "h-8 w-8 shrink-0 cursor-pointer items-center justify-center border-zinc-300 bg-surface text-zinc-300 shadow-none transition-[color,background-color,border-color,border-radius] duration-200 ease-out motion-reduce:transition-none hover:border-zinc-400 hover:bg-zinc-50 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400 dark:border-zinc-600 dark:text-zinc-600 dark:hover:border-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-foreground max-md:hidden md:inline-flex";

const toggleDefaultClass = `${toggleBaseClass} rounded-md border`;
const toggleDockedSeamClass = `${toggleBaseClass} rounded-l-md rounded-r-none border-y border-l border-r-0`;

export function SidebarCollapseToggle({
  className = "",
  dockedSeam = false,
  style,
}: {
  className?: string;
  dockedSeam?: boolean;
  style?: React.CSSProperties;
}) {
  const { pinnedCollapsed, hoverOpen, togglePinned } =
    useHandbookSidebarCollapse();
  const sidebarOpen = !pinnedCollapsed || hoverOpen;

  return (
    <button
      type="button"
      className={`${dockedSeam ? toggleDockedSeamClass : toggleDefaultClass} ${className ?? ""}`.trim()}
      style={style}
      onClick={togglePinned}
      aria-label={pinnedCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      aria-expanded={sidebarOpen}
      aria-controls="handbook-desktop-sidebar"
    >
      <SidebarPanelToggleIcon
        className={`shrink-0 transition-transform duration-200 ease-out motion-reduce:transition-none ${
          pinnedCollapsed ? "" : "rotate-180"
        }`}
      />
    </button>
  );
}
