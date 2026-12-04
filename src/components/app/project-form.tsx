"use client";

import { useActionState } from "react";
import { createProjectAction } from "@/app/actions/projects";
import { Field, fieldDescribedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/form-errors";

const initialState: ActionState = {};

export function ProjectForm({ clients }: { clients: { id: string; name: string }[] }) {
  const [state, formAction, pending] = useActionState(createProjectAction, initialState);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      {state.formError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.formError}
        </p>
      ) : null}

      <Field id="project-client" label="Client" error={state.errors?.clientId}>
        <select
          id="project-client"
          name="clientId"
          required
          aria-invalid={Boolean(state.errors?.clientId)}
          aria-describedby={fieldDescribedBy("project-client", { error: state.errors?.clientId })}
          className="h-11 rounded-lg border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
            </option>
          ))}
        </select>
      </Field>

      <Field id="project-name" label="Project name" error={state.errors?.name}>
        <Input
          id="project-name"
          name="name"
          required
          aria-invalid={Boolean(state.errors?.name)}
          aria-describedby={fieldDescribedBy("project-name", { error: state.errors?.name })}
        />
      </Field>

      <Field id="project-budget" label="Budget (USD)" hint="Optional" error={state.errors?.budget}>
        <Input
          id="project-budget"
          name="budget"
          type="number"
          min="0"
          step="1"
          aria-invalid={Boolean(state.errors?.budget)}
          aria-describedby={fieldDescribedBy("project-budget", { error: state.errors?.budget, hint: "Optional" })}
        />
      </Field>

      <Field id="project-due" label="Due date" hint="Optional" error={state.errors?.dueDate}>
        <Input
          id="project-due"
          name="dueDate"
          type="date"
          aria-invalid={Boolean(state.errors?.dueDate)}
          aria-describedby={fieldDescribedBy("project-due", { error: state.errors?.dueDate, hint: "Optional" })}
        />
      </Field>

      <Button type="submit" disabled={pending}>
        {pending ? "Adding…" : "Add project"}
      </Button>
    </form>
  );
}
