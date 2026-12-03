import { describe, expect, it } from "vitest";
import { signToken, verifyToken, type SessionPayload } from "./token";

const SECRET = "test-secret-32-characters-minimum";
const OTHER_SECRET = "a-completely-different-secret-value";

function payload(overrides: Partial<SessionPayload> = {}): SessionPayload {
  return { userId: "user_1", orgId: "org_1", exp: Math.floor(Date.now() / 1000) + 3600, ...overrides };
}

describe("signToken / verifyToken", () => {
  it("round-trips a valid payload", async () => {
    const token = await signToken(payload(), SECRET);
    const verified = await verifyToken(token, SECRET);

    expect(verified).toEqual(payload());
  });

  it("rejects a token signed with a different secret", async () => {
    const token = await signToken(payload(), SECRET);

    expect(await verifyToken(token, OTHER_SECRET)).toBeNull();
  });

  it("rejects a tampered payload even if the signature segment is untouched", async () => {
    const token = await signToken(payload({ orgId: "org_1" }), SECRET);
    const [, signature] = token.split(".");
    const tamperedPayload = await signToken(payload({ orgId: "org_evil" }), SECRET).then((t) => t.split(".")[0]);
    const tampered = `${tamperedPayload}.${signature}`;

    expect(await verifyToken(tampered, SECRET)).toBeNull();
  });

  it("rejects an expired token", async () => {
    const token = await signToken(payload({ exp: Math.floor(Date.now() / 1000) - 10 }), SECRET);

    expect(await verifyToken(token, SECRET)).toBeNull();
  });

  it("accepts a token that expires one second from now", async () => {
    const now = Date.now();
    const token = await signToken(payload({ exp: Math.floor(now / 1000) + 1 }), SECRET);

    expect(await verifyToken(token, SECRET, now)).not.toBeNull();
  });

  it("rejects malformed tokens", async () => {
    expect(await verifyToken(null, SECRET)).toBeNull();
    expect(await verifyToken("", SECRET)).toBeNull();
    expect(await verifyToken("not-a-token", SECRET)).toBeNull();
    expect(await verifyToken("a.b.c", SECRET)).toBeNull();
    expect(await verifyToken("notbase64url.alsonotbase64url", SECRET)).toBeNull();
  });

  it("rejects a token whose decoded payload is missing required fields", async () => {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const badPayloadB64 = btoa(JSON.stringify({ userId: "user_1" }))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(badPayloadB64));
    const sigB64 = btoa(String.fromCharCode(...new Uint8Array(signature)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    expect(await verifyToken(`${badPayloadB64}.${sigB64}`, SECRET)).toBeNull();
  });
});
