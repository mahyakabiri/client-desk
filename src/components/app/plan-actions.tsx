import { upgradeToProAction, downgradeToFreeAction } from "@/app/actions/billing";
import { Button } from "@/components/ui/button";

export function PlanActions({ isPro }: { isPro: boolean }) {
  return (
    <form action={isPro ? downgradeToFreeAction : upgradeToProAction} className="mt-4">
      <Button type="submit" variant={isPro ? "outline" : "primary"}>
        {isPro ? "Downgrade to Free" : "Upgrade to Pro"}
      </Button>
      <p className="mt-2 text-xs text-muted-foreground">
        Demo only — flips the plan flag with no real payment. Stripe Checkout is on the roadmap.
      </p>
    </form>
  );
}
