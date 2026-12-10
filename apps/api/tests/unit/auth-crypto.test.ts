import { describe, expect, it } from "vitest";
import { hashPassword, signJwt, verifyJwt, verifyPassword } from "../../src/utils/crypto.js";

describe("Web Crypto PBKDF2 & jose JWT helpers", () => {
  const secret = "test-jwt-secret-minimum-32-characters-long-1234";

  it("hashes passwords with PBKDF2-SHA256 (100k iterations) and verifies correctly", async () => {
    const start = Date.now();
    const hash = await hashPassword("StrongPass123");
    const elapsedMs = Date.now() - start;

    expect(hash).toMatch(/^pbkdf2_sha256\$100000\$/);
    expect(elapsedMs).toBeLessThan(1000);
    expect(await verifyPassword("StrongPass123", hash)).toBe(true);
    expect(await verifyPassword("WrongPass123", hash)).toBe(false);
    expect(await verifyPassword("StrongPass123", "malformed-hash")).toBe(false);
  });

  it("produces unique salts for identical passwords", async () => {
    const hashA = await hashPassword("SamePassword1");
    const hashB = await hashPassword("SamePassword1");
    expect(hashA).not.toBe(hashB);
  });

  it("signs and verifies JWTs and rejects expired or tampered tokens", async () => {
    const token = await signJwt(
      { sub: "user-1", email: "user@example.com", role: "USER" },
      secret,
      60,
    );
    const verified = await verifyJwt(token, secret);
    expect(verified).toEqual({ sub: "user-1", email: "user@example.com", role: "USER" });

    expect(await verifyJwt(token, "wrong-secret-minimum-32-characters-long")).toBeNull();

    const expiredToken = await signJwt(
      { sub: "user-1", email: "user@example.com", role: "USER" },
      secret,
      -10,
    );
    expect(await verifyJwt(expiredToken, secret)).toBeNull();
  });
});
