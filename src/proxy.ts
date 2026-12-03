import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireSessionSecret, verifyToken, SESSION_COOKIE } from "@/lib/auth/token";

const PROTECTED_PREFIXES = ["/app"];
const AUTH_ONLY_ROUTES = ["/login", "/signup"];

/**
 * Optimistic only: verifies the cookie's signature and expiry, never hits the
 * database. Real authorization still happens in `requireUser()` close to the
 * data, since Proxy runs on every route (including prefetches) and a matcher
 * change could silently stop covering a path.
 */
export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  const isAuthOnly = AUTH_ONLY_ROUTES.includes(pathname);

  if (!isProtected && !isAuthOnly) return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifyToken(token, requireSessionSecret());

  if (isProtected && !session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthOnly && session) {
    return NextResponse.redirect(new URL("/app", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.(?:png|svg|ico|jpg|jpeg|webp)$).*)"],
};
