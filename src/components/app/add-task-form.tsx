"use client";

import { useActionState } from "react";
import { createTaskAction } from "@/app/actions/tasks";
import { Field, fieldDescribedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/form-errors";

const initialState: ActionState = {};

export function AddTaskForm({ projectId }: { projectId: string }) {
  const [state, formAction, pending] = useActionState(createTaskAction, initialState);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <input type="hidden" name="projectId" value={projectId} />

      <Field id="task-title" label="Task title" error={state.errors?.title} className="flex-1">
        <Input
          id="task-title"
          name="title"
          required
          aria-invalid={Boolean(state.errors?.title)}
          aria-describedby={fieldDescribedBy("task-title", { error: state.errors?.title })}
        />
      </Field>

      <Button type="submit" disabled={pending}>
        {pending ? "Adding…" : "Add task"}
      </Button>

      {state.formError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.formError}
        </p>
      ) : null}
    </form>
  );
}
