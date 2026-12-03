import { BookmarksPanel } from "@/components/handbook/bookmarks/bookmarks-panel";
import { Sidebar } from "@/components/handbook/sidebar/sidebar";
import { SidebarFooter } from "@/components/handbook/sidebar/sidebar-footer";
import { SidebarSectionSwitcher } from "@/components/handbook/sidebar/sidebar-section-switcher";

export function HandbookSidebarAside({
  className = "",
  collapsed = false,
  id,
  layout = "panel",
}: {
  className?: string;
  collapsed?: boolean;
  id?: string;
  layout?: "panel" | "mobile";
}) {
  const layoutClass =
    layout === "mobile"
      ? "w-full max-w-full"
      : "w-[var(--handbook-sidebar-width)]";

  return (
    <aside
      id={id}
      data-sidebar-layout={layout === "mobile" ? "mobile" : undefined}
      inert={layout === "panel" && collapsed ? true : undefined}
      aria-hidden={layout === "panel" && collapsed ? true : undefined}
      className={`flex h-full min-h-0 shrink-0 flex-col overflow-hidden border-border bg-surface font-sans ${layoutClass} ${className}`.trim()}
    >
      <div className="handbook-sidebar-chrome flex shrink-0 flex-col gap-2 border-b border-border px-3 py-[var(--handbook-sidebar-chrome-pad-y)]">
        <div className="handbook-sidebar-section-switcher h-[var(--handbook-sidebar-section-switcher-height)]">
          <SidebarSectionSwitcher />
        </div>
        <BookmarksPanel />
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <Sidebar />
      </div>
      <SidebarFooter />
    </aside>
  );
}
