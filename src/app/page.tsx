import { Suspense } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { AuthNav, AuthNavFallback } from "@/components/marketing/auth-nav";

export default function Home() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <span className="text-lg font-semibold">ClientDesk</span>
        <Suspense fallback={<AuthNavFallback />}>
          <AuthNav />
        </Suspense>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
        <Badge variant="primary">Multi-tenant workspace</Badge>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance">
          Client projects, without the chaos.
        </h1>
        <p className="max-w-md text-muted-foreground">
          A fast workspace for freelancers and small agencies to manage clients, projects and tasks in one place.
        </p>
        <Card className="max-w-sm text-left">
          <p className="text-sm text-muted-foreground">
            Every organization&apos;s data is isolated. Sign up, log in, or open a private demo workspace with one
            click.
          </p>
          <Link href="/signup" className={buttonVariants({ variant: "primary", className: "mt-4 w-full" })}>
            Try the live demo
          </Link>
        </Card>
      </main>
    </div>
  );
}
