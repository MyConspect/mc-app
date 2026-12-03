import type { NoteSearchEntry } from "@/lib/nav/search-sidebar";
import type { SidebarRow } from "@/lib/nav/types";
import { HandbookHeader } from "@/components/handbook/shell/handbook-header";
import { HandbookNoteSearchLoader } from "@/components/handbook/context/handbook-note-search-loader";
import { HandbookNavProvider } from "@/components/handbook/context/handbook-nav-context";
import { HandbookSearchProvider } from "@/components/handbook/context/handbook-search-context";
import { HandbookMobileSidebarDrawer } from "@/components/handbook/shell/handbook-mobile-sidebar-drawer";
import { HandbookMobileSidebarProvider } from "@/components/handbook/shell/handbook-mobile-sidebar-context";
import { HandbookShellMain } from "@/components/handbook/shell/handbook-shell-main";
import { HandbookSidebarCollapseProvider } from "@/components/handbook/shell/handbook-sidebar-collapse-context";

export function HandbookShell({
  children,
  nodes,
  noteSearch = [],
}: {
  children: React.ReactNode;
  nodes: SidebarRow[];
  noteSearch?: readonly NoteSearchEntry[];
}) {
  return (
    <HandbookNavProvider nodes={nodes} noteSearch={noteSearch}>
      <HandbookSearchProvider>
        <HandbookNoteSearchLoader />
        <HandbookMobileSidebarProvider>
          <HandbookSidebarCollapseProvider>
            <div className="flex h-dvh min-h-0 flex-col overflow-hidden">
              <HandbookHeader />
              <HandbookShellMain>{children}</HandbookShellMain>
              <HandbookMobileSidebarDrawer />
            </div>
          </HandbookSidebarCollapseProvider>
        </HandbookMobileSidebarProvider>
      </HandbookSearchProvider>
    </HandbookNavProvider>
  );
}
