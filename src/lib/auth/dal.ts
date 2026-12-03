import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getSession } from "./session";
import { store } from "@/lib/data";
import type { AuthedUser } from "@/lib/domain/types";

/**
 * The only place a session cookie becomes a user. Every page and every Server
 * Action must call this (never trust an orgId/userId from form input or props),
 * because Server Actions are public POST endpoints.
 */
export const requireUser = cache(async (): Promise<AuthedUser> => {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await store.findUserById(session.orgId, session.userId);
  if (!user) redirect("/login");

  return { id: user.id, orgId: user.orgId, email: user.email, name: user.name };
});

/** For routes that render differently when signed in without forcing a redirect. */
export const getOptionalUser = cache(async (): Promise<AuthedUser | null> => {
  const session = await getSession();
  if (!session) return null;

  const user = await store.findUserById(session.orgId, session.userId);
  if (!user) return null;

  return { id: user.id, orgId: user.orgId, email: user.email, name: user.name };
});
