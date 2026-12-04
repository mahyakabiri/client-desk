import { requireUser } from "@/lib/auth/dal";
import { store } from "@/lib/data";
import { logoutAction } from "@/app/actions/auth";
import { Badge } from "@/components/ui/badge";

/** Reads the session, so it streams in behind the <Suspense> boundary in the layout. */
export async function SidebarAccount() {
  const user = await requireUser();
  const org = await store.findOrgById(user.orgId);

  return (
    <div className="flex flex-col gap-2 border-t border-border pt-4">
      <div>
        <p className="text-sm font-medium">{org?.name ?? "Workspace"}</p>
        <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
          {user.name}
          <Badge variant={org?.plan === "pro" ? "primary" : "default"}>{org?.plan === "pro" ? "Pro" : "Free"}</Badge>
        </p>
      </div>
      <form action={logoutAction}>
        <button type="submit" className="text-left text-sm text-muted-foreground hover:text-foreground">
          Log out
        </button>
      </form>
    </div>
  );
}

export function SidebarAccountFallback() {
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-4" aria-hidden="true">
      <div className="h-4 w-24 animate-pulse rounded bg-muted" />
      <div className="h-3 w-16 animate-pulse rounded bg-muted" />
    </div>
  );
}
