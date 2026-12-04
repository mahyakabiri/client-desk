"use server";

import { redirect } from "next/navigation";
import { createClientSchema } from "@/lib/domain/schemas";
import { store } from "@/lib/data";
import { requireUser } from "@/lib/auth/dal";
import { fieldErrorsFromZod, type ActionState } from "@/lib/form-errors";

export async function createClientAction(_prevState: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();

  const parsed = createClientSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
  });
  if (!parsed.success) return { errors: fieldErrorsFromZod(parsed.error) };

  await store.createClient(user.orgId, {
    name: parsed.data.name,
    email: parsed.data.email ? parsed.data.email : null,
  });

  redirect("/app/clients");
}
