"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/dal";
import { store } from "@/lib/data";

export async function upgradeToProAction(): Promise<void> {
  const user = await requireUser();
  await store.setOrgPlan(user.orgId, "pro");
  redirect("/app/billing");
}

export async function downgradeToFreeAction(): Promise<void> {
  const user = await requireUser();
  await store.setOrgPlan(user.orgId, "free");
  redirect("/app/billing");
}
