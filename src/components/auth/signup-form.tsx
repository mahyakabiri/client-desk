"use client";

import { useActionState } from "react";
import { signupAction, type AuthActionState } from "@/app/actions/auth";
import { Field, fieldDescribedBy } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const initialState: AuthActionState = {};

export function SignupForm() {
  const [state, formAction, pending] = useActionState(signupAction, initialState);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      {state.formError ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.formError}
        </p>
      ) : null}

      <Field id="orgName" label="Workspace name" error={state.errors?.orgName}>
        <Input
          id="orgName"
          name="orgName"
          type="text"
          autoComplete="organization"
          required
          aria-invalid={Boolean(state.errors?.orgName)}
          aria-describedby={fieldDescribedBy("orgName", { error: state.errors?.orgName })}
        />
      </Field>

      <Field id="name" label="Your name" error={state.errors?.name}>
        <Input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          aria-invalid={Boolean(state.errors?.name)}
          aria-describedby={fieldDescribedBy("name", { error: state.errors?.name })}
        />
      </Field>

      <Field id="email" label="Email" error={state.errors?.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(state.errors?.email)}
          aria-describedby={fieldDescribedBy("email", { error: state.errors?.email })}
        />
      </Field>

      <Field id="password" label="Password" error={state.errors?.password} hint="At least 8 characters">
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={Boolean(state.errors?.password)}
          aria-describedby={fieldDescribedBy("password", { error: state.errors?.password, hint: "At least 8 characters" })}
        />
      </Field>

      <Button type="submit" disabled={pending} className="mt-2">
        {pending ? "Creating your workspace…" : "Create workspace"}
      </Button>
    </form>
  );
}
