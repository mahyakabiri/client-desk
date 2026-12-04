"use server";

import { redirect } from "next/navigation";
import { loginSchema, signupSchema } from "@/lib/domain/schemas";
import { store } from "@/lib/data";
import { seedDemoOrg } from "@/lib/data/seed";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession } from "@/lib/auth/session";
import { fieldErrorsFromZod, type ActionState } from "@/lib/form-errors";

export type AuthActionState = ActionState;

// Hashed once per server instance, so a login for an email that doesn't exist still
// pays the cost of a real scrypt verify — this and a real failed verify should look
// the same to a timing attacker, and both return the same error to the client.
const dummyHash = hashPassword("not-a-real-password-used-only-for-timing-safety");

export async function signupAction(_prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = signupSchema.safeParse({
    orgName: formData.get("orgName"),
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { errors: fieldErrorsFromZod(parsed.error) };

  const existing = await store.findUserByEmail(parsed.data.email);
  if (existing) return { errors: { email: "An account with this email already exists" } };

  const passwordHash = await hashPassword(parsed.data.password);
  const { org, user } = await store.createOrgWithOwner({
    orgName: parsed.data.orgName,
    name: parsed.data.name,
    email: parsed.data.email,
    passwordHash,
  });

  await createSession(user.id, org.id);
  redirect("/app");
}

export async function loginAction(_prevState: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { errors: fieldErrorsFromZod(parsed.error) };

  const user = await store.findUserByEmail(parsed.data.email);
  const valid = await verifyPassword(parsed.data.password, user?.passwordHash ?? (await dummyHash));
  if (!user || !valid) return { formError: "Invalid email or password" };

  await createSession(user.id, user.orgId);
  redirect("/app");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}

/** One click gives the visitor a private, pre-filled org — no sign-up needed. */
export async function demoAction(): Promise<void> {
  const { org, user } = await seedDemoOrg(store);
  await createSession(user.id, org.id);
  redirect("/app");
}
