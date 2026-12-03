import "server-only";
import { cookies } from "next/headers";
import { requireSessionSecret, signToken, verifyToken, SESSION_COOKIE, SESSION_TTL_SECONDS } from "./token";
import type { SessionPayload } from "./token";

/**
 * Sets the signed session cookie after a successful signup or login.
 * `httpOnly` + `sameSite=lax` keep the token out of JS and off cross-site requests.
 */
export async function createSession(userId: string, orgId: string): Promise<void> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const token = await signToken({ userId, orgId, exp }, requireSessionSecret());

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return verifyToken(token, requireSessionSecret());
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
