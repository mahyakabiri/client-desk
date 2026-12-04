import "server-only";
import { cacheLife } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "./session";
import { store } from "@/lib/data";
import type { AuthedUser } from "@/lib/domain/types";

/**
 * The only place a session cookie becomes a user. Every page and every Server
 * Action must call this (never trust an orgId/userId from form input or props),
 * because Server Actions are public POST endpoints.
 *
 * `"use cache: private"` keeps the cookie read and its expiry check out of the
 * static shell entirely (a `<Suspense>` boundary alone isn't enough: Cache
 * Components still executes the subtree once while building the shell, which
 * flags `Date.now()` inside `verifyToken` as an unstable value).
 */
export async function requireUser(): Promise<AuthedUser> {
  "use cache: private";
  cacheLife({ stale: 30 });

  const session = await getSession();
  if (!session) redirect("/login");

  const user = await store.findUserById(session.orgId, session.userId);
  if (!user) redirect("/login");

  return { id: user.id, orgId: user.orgId, email: user.email, name: user.name };
}

/** For routes that render differently when signed in without forcing a redirect. */
export async function getOptionalUser(): Promise<AuthedUser | null> {
  "use cache: private";
  cacheLife({ stale: 30 });

  const session = await getSession();
  if (!session) return null;

  const user = await store.findUserById(session.orgId, session.userId);
  if (!user) return null;

  return { id: user.id, orgId: user.orgId, email: user.email, name: user.name };
}
