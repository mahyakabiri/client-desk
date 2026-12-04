"use server";

import { redirect } from "next/navigation";
import { createProjectSchema } from "@/lib/domain/schemas";
import { store } from "@/lib/data";
import { requireUser } from "@/lib/auth/dal";
import { fieldErrorsFromZod, type ActionState } from "@/lib/form-errors";
import { FREE_PLAN_PROJECT_LIMIT } from "@/lib/domain/types";

export async function createProjectAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();

  const parsed = createProjectSchema.safeParse({
    clientId: formData.get("clientId"),
    name: formData.get("name"),
    budget: formData.get("budget"),
    dueDate: formData.get("dueDate"),
  });
  if (!parsed.success) return { errors: fieldErrorsFromZod(parsed.error) };

  const org = await store.findOrgById(user.orgId);
  if (org?.plan !== "pro") {
    const existingProjects = await store.listProjects(user.orgId);
    if (existingProjects.length >= FREE_PLAN_PROJECT_LIMIT) {
      return {
        formError: `The Free plan is limited to ${FREE_PLAN_PROJECT_LIMIT} projects. Upgrade to Pro for unlimited projects.`,
      };
    }
  }

  const budgetCents = parsed.data.budget ? Math.round(Number(parsed.data.budget) * 100) : 0;
  const dueDate = parsed.data.dueDate ? new Date(parsed.data.dueDate).toISOString() : null;

  try {
    await store.createProject(user.orgId, {
      clientId: parsed.data.clientId,
      name: parsed.data.name,
      budgetCents,
      dueDate,
    });
  } catch (error) {
    return { formError: error instanceof Error ? error.message : "Could not create the project" };
  }

  redirect("/app/projects");
}
