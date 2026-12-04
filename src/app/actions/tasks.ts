"use server";

import { redirect } from "next/navigation";
import { createTaskSchema, moveTaskSchema } from "@/lib/domain/schemas";
import { store } from "@/lib/data";
import { requireUser } from "@/lib/auth/dal";
import { fieldErrorsFromZod, type ActionState } from "@/lib/form-errors";
import type { TaskStatus } from "@/lib/domain/types";

export async function createTaskAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();

  const parsed = createTaskSchema.safeParse({
    projectId: formData.get("projectId"),
    title: formData.get("title"),
  });
  if (!parsed.success) return { errors: fieldErrorsFromZod(parsed.error) };

  try {
    await store.createTask(user.orgId, { projectId: parsed.data.projectId, title: parsed.data.title });
  } catch (error) {
    return { formError: error instanceof Error ? error.message : "Could not add the task" };
  }

  redirect(`/app/projects/${parsed.data.projectId}`);
}

/**
 * Called directly from the Kanban board's client component (drag end, or the
 * status-menu fallback) rather than via a form — the client already applied
 * the optimistic update with the same pure `moveTask()` the server uses here.
 */
export async function moveTaskAction(taskId: string, toStatus: TaskStatus, toIndex: number): Promise<void> {
  const user = await requireUser();

  const parsed = moveTaskSchema.safeParse({ taskId, status: toStatus, order: toIndex });
  if (!parsed.success) return;

  await store.moveTask(user.orgId, parsed.data.taskId, parsed.data.status as TaskStatus, parsed.data.order);
}
