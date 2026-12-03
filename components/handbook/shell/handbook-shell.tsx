import type { SidebarRow } from "@/lib/nav/types";
import { HandbookHeader } from "@/components/handbook/shell/handbook-header";
import { HandbookNavProvider } from "@/components/handbook/context/handbook-nav-context";
import { HandbookMobileSidebarDrawer } from "@/components/handbook/shell/handbook-mobile-sidebar-drawer";
import { HandbookMobileSidebarProvider } from "@/components/handbook/shell/handbook-mobile-sidebar-context";
import { HandbookShellMain } from "@/components/handbook/shell/handbook-shell-main";
import { HandbookSidebarCollapseProvider } from "@/components/handbook/shell/handbook-sidebar-collapse-context";

export function HandbookShell({
  children,
  nodes,
}: {
  children: React.ReactNode;
  nodes: SidebarRow[];
}) {
  return (
    <HandbookNavProvider nodes={nodes}>
      <HandbookMobileSidebarProvider>
        <HandbookSidebarCollapseProvider>
          <div className="flex h-dvh min-h-0 flex-col overflow-hidden">
            <HandbookHeader />
            <HandbookShellMain>{children}</HandbookShellMain>
            <HandbookMobileSidebarDrawer />
          </div>
        </HandbookSidebarCollapseProvider>
      </HandbookMobileSidebarProvider>
    </HandbookNavProvider>
  );
}
