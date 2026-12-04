import { Suspense } from "react";
import { Sidebar, SidebarFallback } from "@/components/app/sidebar";
import { SidebarAccount, SidebarAccountFallback } from "@/components/app/sidebar-account";

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <div className="flex min-h-full flex-1">
      <aside className="flex w-64 shrink-0 flex-col justify-between border-r border-border px-4 py-6">
        <Suspense fallback={<SidebarFallback />}>
          <Sidebar />
        </Suspense>
        <Suspense fallback={<SidebarAccountFallback />}>
          <SidebarAccount />
        </Suspense>
      </aside>
      <main id="main-content" tabIndex={-1} className="flex-1 px-8 py-8">
        {children}
      </main>
    </div>
  );
}
