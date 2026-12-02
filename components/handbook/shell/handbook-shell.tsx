import { SIDEBAR_TEST_NODES } from "@/lib/nav/__fixtures__/sidebar-test-data";
import { HandbookBreadcrumbs } from "@/components/handbook/breadcrumbs/handbook-breadcrumbs";
import { HandbookHeader } from "@/components/handbook/shell/handbook-header";
import { HandbookNavProvider } from "@/components/handbook/context/handbook-nav-context";
import { Sidebar } from "@/components/handbook/sidebar/sidebar";
import { SidebarFooter } from "@/components/handbook/sidebar/sidebar-footer";
import { SidebarSectionSwitcher } from "@/components/handbook/sidebar/sidebar-section-switcher";

export function HandbookShell({ children }: { children: React.ReactNode }) {
  return (
    <HandbookNavProvider nodes={SIDEBAR_TEST_NODES}>
      <div className="flex h-dvh min-h-0 flex-col overflow-hidden">
        <HandbookHeader />
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <aside className="flex h-full min-h-0 w-[280px] shrink-0 flex-col overflow-hidden border-r border-border bg-surface">
            <div className="h-[44px] shrink-0 border-b border-border px-3 py-1.5">
              <SidebarSectionSwitcher />
            </div>
            <Sidebar />
            <SidebarFooter />
          </aside>
          <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            <div className="flex h-[44px] shrink-0 items-center border-b border-border px-[18px] py-1.5">
              <HandbookBreadcrumbs />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-[18px]">
              {children}
            </div>
          </main>
        </div>
      </div>
    </HandbookNavProvider>
  );
}
