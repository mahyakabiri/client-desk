import Link from "next/link";
import { getOptionalUser } from "@/lib/auth/dal";
import { buttonVariants } from "@/components/ui/button";

/**
 * Reads the session cookie, so it can't be part of the static shell — the
 * caller must wrap this in <Suspense>. Streams in on every navigation while
 * the rest of the page (no runtime reads of its own) prerenders instantly.
 */
export async function AuthNav() {
  const user = await getOptionalUser();

  if (user) {
    return (
      <Link href="/app" className={buttonVariants({ variant: "primary", size: "sm" })}>
        Go to dashboard
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        Log in
      </Link>
      <Link href="/signup" className={buttonVariants({ variant: "primary", size: "sm" })}>
        Sign up
      </Link>
    </div>
  );
}

export function AuthNavFallback() {
  return <div className="h-9 w-40 animate-pulse rounded-full bg-muted" aria-hidden="true" />;
}
