export interface SessionPayload {
  userId: string;
  orgId: string;
  exp: number;
}

export const SESSION_COOKIE = "session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

const DEV_FALLBACK_SECRET = "dev-only-insecure-session-secret-do-not-use-in-production";

/**
 * Production must set SESSION_SECRET; locally it falls back to a fixed, clearly
 * labelled dev secret so `npm run dev` works without extra setup.
 */
export function requireSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET environment variable is not set");
  }
  return DEV_FALLBACK_SECRET;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

/**
 * Signs a session payload as `<base64url payload>.<base64url HMAC-SHA256 signature>`
 * using Web Crypto, so the same code verifies a cookie from a Server Action/Route
 * Handler (Node) and from `proxy.ts` (also Node.js runtime, but kept portable).
 */
export async function signToken(payload: SessionPayload, secret: string): Promise<string> {
  const payloadB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret), new TextEncoder().encode(payloadB64));
  return `${payloadB64}.${toBase64Url(new Uint8Array(signature))}`;
}

/**
 * Verifies signature, shape and expiry. Returns null rather than throwing for any
 * malformed, tampered or expired token so callers can treat "no session" uniformly.
 */
export async function verifyToken(
  token: string | undefined | null,
  secret: string,
  now: number = Date.now(),
): Promise<SessionPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, signatureB64] = parts;

  let signatureValid: boolean;
  try {
    signatureValid = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(secret),
      fromBase64Url(signatureB64),
      new TextEncoder().encode(payloadB64),
    );
  } catch {
    return null;
  }
  if (!signatureValid) return null;

  let payload: SessionPayload;
  try {
    payload = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64)));
  } catch {
    return null;
  }

  if (typeof payload?.userId !== "string" || typeof payload?.orgId !== "string" || typeof payload?.exp !== "number") {
    return null;
  }
  if (payload.exp * 1000 < now) return null;

  return payload;
}
