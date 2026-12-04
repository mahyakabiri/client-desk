"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FolderKanban, Users, CreditCard } from "lucide-react";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { FOCUS_RING } from "@/lib/a11y";

const NAV_ITEMS = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/projects", label: "Projects", icon: FolderKanban },
  { href: "/app/clients", label: "Clients", icon: Users },
  { href: "/app/billing", label: "Billing", icon: CreditCard },
] as const;

function NavLinks({ isActive }: { isActive: (href: string) => boolean }) {
  return (
    <nav className="flex flex-col gap-1">
      <div className="mb-6 flex items-center justify-between px-2">
        <Link href="/" className={cn("rounded text-lg font-semibold", FOCUS_RING)}>
          ClientDesk
        </Link>
        <ThemeToggle />
      </div>
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              FOCUS_RING,
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * `usePathname()` can't be resolved at prerender time on a route with no
 * `generateStaticParams` (e.g. `/app/projects/[projectId]`), so this must sit
 * behind a <Suspense> boundary in the layout. {@link SidebarFallback} renders
 * the same links without highlighting, so that boundary has no visible flash
 * on the static sibling routes where the pathname is already known.
 */
export function Sidebar() {
  const pathname = usePathname();
  return <NavLinks isActive={(href) => (href === "/app" ? pathname === "/app" : pathname.startsWith(href))} />;
}

export function SidebarFallback() {
  return <NavLinks isActive={() => false} />;
}
