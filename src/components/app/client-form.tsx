"use client";

import { useActionState } from "react";
import { createClientAction } from "@/app/actions/clients";
import { Field, fieldDescribedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/form-errors";

const initialState: ActionState = {};

export function ClientForm() {
  const [state, formAction, pending] = useActionState(createClientAction, initialState);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      {state.formError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.formError}
        </p>
      ) : null}

      <Field id="client-name" label="Name" error={state.errors?.name}>
        <Input
          id="client-name"
          name="name"
          required
          aria-invalid={Boolean(state.errors?.name)}
          aria-describedby={fieldDescribedBy("client-name", { error: state.errors?.name })}
        />
      </Field>

      <Field id="client-email" label="Email" hint="Optional" error={state.errors?.email}>
        <Input
          id="client-email"
          name="email"
          type="email"
          aria-invalid={Boolean(state.errors?.email)}
          aria-describedby={fieldDescribedBy("client-email", { error: state.errors?.email, hint: "Optional" })}
        />
      </Field>

      <Button type="submit" disabled={pending}>
        {pending ? "Adding…" : "Add client"}
      </Button>
    </form>
  );
}
