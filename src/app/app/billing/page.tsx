import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/auth/dal";
import { store } from "@/lib/data";
import { FREE_PLAN_PROJECT_LIMIT } from "@/lib/domain/types";
import { PlanActions } from "@/components/app/plan-actions";

export default function BillingPage() {
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold">Billing</h1>
      <Suspense fallback={<BillingSkeleton />}>
        <BillingContent />
      </Suspense>
    </div>
  );
}

async function BillingContent() {
  const user = await requireUser();
  const [org, projects] = await Promise.all([store.findOrgById(user.orgId), store.listProjects(user.orgId)]);
  const isPro = org?.plan === "pro";

  return (
    <Card className="max-w-md">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Current plan</h2>
        <Badge variant={isPro ? "primary" : "default"}>{isPro ? "Pro" : "Free"}</Badge>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {isPro ? "Unlimited projects." : `${projects.length} of ${FREE_PLAN_PROJECT_LIMIT} projects used.`}
      </p>
      <PlanActions isPro={isPro} />
    </Card>
  );
}

function BillingSkeleton() {
  return <div className="h-40 max-w-md animate-pulse rounded-2xl bg-muted" aria-hidden="true" />;
}
