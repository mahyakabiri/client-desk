import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { FREE_PLAN_PROJECT_LIMIT } from "@/lib/domain/types";

export default function PricingPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center gap-10 px-6 py-20"
    >
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Simple pricing</h1>
        <p className="mt-2 text-muted-foreground">Start free. Upgrade when you outgrow it.</p>
      </div>

      <div className="grid w-full gap-6 sm:grid-cols-2">
        <Card className="flex flex-col gap-4">
          <div>
            <h2 className="text-lg font-semibold">Free</h2>
            <p className="text-sm text-muted-foreground">For getting started</p>
          </div>
          <p className="text-3xl font-semibold">$0</p>
          <ul className="flex flex-1 flex-col gap-2 text-sm text-muted-foreground">
            <li>Up to {FREE_PLAN_PROJECT_LIMIT} projects</li>
            <li>Unlimited clients and tasks</li>
            <li>Kanban board</li>
          </ul>
          <Link href="/signup" className={buttonVariants({ variant: "outline" })}>
            Get started
          </Link>
        </Card>

        <Card className="flex flex-col gap-4 border-primary">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Pro</h2>
            <Badge variant="primary">Most popular</Badge>
          </div>
          <p className="text-sm text-muted-foreground">For growing studios</p>
          <p className="text-3xl font-semibold">
            $19<span className="text-base font-normal text-muted-foreground">/month</span>
          </p>
          <ul className="flex flex-1 flex-col gap-2 text-sm text-muted-foreground">
            <li>Unlimited projects</li>
            <li>Unlimited clients and tasks</li>
            <li>Kanban board</li>
            <li>Priority support</li>
          </ul>
          <Link href="/signup" className={buttonVariants({ variant: "primary" })}>
            Upgrade to Pro
          </Link>
        </Card>
      </div>
    </main>
  );
}
