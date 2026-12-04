import { Suspense } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { AuthNav, AuthNavFallback } from "@/components/marketing/auth-nav";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { demoAction } from "@/app/actions/auth";
import { FOCUS_RING } from "@/lib/a11y";

export default function Home() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="flex items-center justify-between border-b border-border px-6 py-4">
        <span className="text-lg font-semibold">ClientDesk</span>
        <nav className="flex items-center gap-6">
          <Link
            href="/pricing"
            className={`text-sm font-medium text-muted-foreground hover:text-foreground ${FOCUS_RING}`}
          >
            Pricing
          </Link>
          <ThemeToggle />
          <Suspense fallback={<AuthNavFallback />}>
            <AuthNav />
          </Suspense>
        </nav>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center"
      >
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
          <form action={demoAction} className="mt-4">
            <Button type="submit" className="w-full">
              Try the live demo
            </Button>
          </form>
          <Link
            href="/signup"
            className={buttonVariants({ variant: "outline", className: "mt-2 w-full" })}
          >
            Create an account
          </Link>
        </Card>
      </main>
    </div>
  );
}
