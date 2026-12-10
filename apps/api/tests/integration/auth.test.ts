import { env, SELF } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";

interface TestEnv {
  DB: D1Database;
  JWT_SECRET: string;
}

function getTestEnv(): TestEnv {
  return env as unknown as TestEnv;
}

function extractCookie(res: Response): string {
  const setCookie = res.headers.get("set-cookie");
  if (!setCookie) return "";
  return setCookie.split(";")[0] ?? "";
}

async function resetDb(): Promise<void> {
  const { DB } = getTestEnv();
  await DB.batch([
    DB.prepare("DELETE FROM bookings"),
    DB.prepare("DELETE FROM events"),
    DB.prepare("DELETE FROM users"),
    DB.prepare("DELETE FROM rate_limits"),
  ]);
}

describe("Auth & RBAC integration (D1 + Workers)", () => {
  beforeEach(async () => {
    await resetDb();
  });

  it("registers a USER with normalized email, hashed password, and HttpOnly cookie", async () => {
    const res = await SELF.fetch("http://localhost:5173/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "http://localhost:5173",
      },
      body: JSON.stringify({
        name: "Alice Rao",
        email: "  Alice.Rao@Example.COM ",
        password: "Password123",
      }),
    });

    expect(res.status).toBe(201);
    const body = (await res.json()) as {
      success: boolean;
      data: { user: { id: string; name: string; email: string; role: string; passwordHash?: string } };
    };
    expect(body.success).toBe(true);
    expect(body.data.user.email).toBe("alice.rao@example.com");
    expect(body.data.user.role).toBe("USER");
    expect(body.data.user.passwordHash).toBeUndefined();

    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain("eventra_session=");
    expect(setCookie.toLowerCase()).toContain("httponly");
    expect(setCookie.toLowerCase()).toContain("samesite=lax");

    const row = await getTestEnv()
      .DB.prepare("SELECT email, password_hash, role FROM users WHERE email = ?")
      .bind("alice.rao@example.com")
      .first<{ email: string; password_hash: string; role: string }>();
    expect(row).not.toBeNull();
    expect(row?.role).toBe("USER");
    expect(row?.password_hash).toMatch(/^pbkdf2_sha256\$100000\$/);
    expect(row?.password_hash).not.toContain("Password123");
  });

  it("rejects duplicate emails regardless of casing or whitespace", async () => {
    await SELF.fetch("http://localhost:5173/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({
        name: "Alice Rao",
        email: "alice@example.com",
        password: "Password123",
      }),
    });

    const dup = await SELF.fetch("http://localhost:5173/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({
        name: "Alice Duplicate",
        email: "  ALICE@EXAMPLE.COM ",
        password: "Password123",
      }),
    });

    expect(dup.status).toBe(409);
    const body = (await dup.json()) as { success: boolean; error: { code: string } };
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("EMAIL_ALREADY_EXISTS");
  });

  it("rejects invalid email, weak password, missing fields, and mass-assignment role escalation", async () => {
    const badEmail = await SELF.fetch("http://localhost:5173/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({ name: "Bob", email: "not-an-email", password: "Password123" }),
    });
    expect(badEmail.status).toBe(400);

    const weakPwd = await SELF.fetch("http://localhost:5173/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({ name: "Bob", email: "bob@example.com", password: "short" }),
    });
    expect(weakPwd.status).toBe(400);

    const roleEscalation = await SELF.fetch("http://localhost:5173/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({
        name: "Mallory",
        email: "mallory@example.com",
        password: "Password123",
        role: "ADMIN",
      }),
    });
    expect(roleEscalation.status).toBe(400);

    const row = await getTestEnv()
      .DB.prepare("SELECT id FROM users WHERE email = ?")
      .bind("mallory@example.com")
      .first();
    expect(row).toBeNull();
  });

  it("logs in with normalized email, restores session on /api/auth/me, and logs out", async () => {
    await SELF.fetch("http://localhost:5173/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({
        name: "Kiran Verma",
        email: "kiran@example.com",
        password: "Password123",
      }),
    });

    const loginRes = await SELF.fetch("http://localhost:5173/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({
        email: " KIRAN@example.com ",
        password: "Password123",
      }),
    });
    expect(loginRes.status).toBe(200);
    const cookie = extractCookie(loginRes);
    expect(cookie).toContain("eventra_session=");

    const meRes = await SELF.fetch("http://localhost:5173/api/auth/me", {
      headers: { Cookie: cookie },
    });
    expect(meRes.status).toBe(200);
    expect(meRes.headers.get("cache-control")).toContain("no-store");
    const meBody = (await meRes.json()) as {
      success: boolean;
      data: { user: { email: string; role: string } };
    };
    expect(meBody.data.user.email).toBe("kiran@example.com");

    const logoutRes = await SELF.fetch("http://localhost:5173/api/auth/logout", {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: "http://localhost:5173",
        "X-Requested-With": "Eventra",
      },
    });
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.headers.get("set-cookie")).toContain("Max-Age=0");
  });

  it("rejects invalid login credentials with generic 401 and rate-limits brute force", async () => {
    await SELF.fetch("http://localhost:5173/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({
        name: "Rate User",
        email: "rate@example.com",
        password: "Password123",
      }),
    });

    const badPass = await SELF.fetch("http://localhost:5173/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({ email: "rate@example.com", password: "WrongPassword1" }),
    });
    expect(badPass.status).toBe(401);
    const badBody = (await badPass.json()) as { error: { code: string; message: string } };
    expect(badBody.error.code).toBe("INVALID_CREDENTIALS");

    const unknownUser = await SELF.fetch("http://localhost:5173/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({ email: "nobody@example.com", password: "WrongPassword1" }),
    });
    expect(unknownUser.status).toBe(401);
    const unknownBody = (await unknownUser.json()) as { error: { code: string; message: string } };
    expect(unknownBody.error.message).toBe(badBody.error.message);

    // Exhaust rate limit window (10 attempts per window)
    let limitedStatus = 0;
    for (let i = 0; i < 12; i++) {
      const attempt = await SELF.fetch("http://localhost:5173/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: "http://localhost:5173",
          "CF-Connecting-IP": "203.0.113.50",
        },
        body: JSON.stringify({ email: "rate@example.com", password: "WrongPassword1" }),
      });
      if (attempt.status === 429) {
        limitedStatus = attempt.status;
        break;
      }
    }
    expect(limitedStatus).toBe(429);
  });

  it("rejects missing, invalid, or tampered JWTs and enforces CSRF origin & admin RBAC", async () => {
    const noToken = await SELF.fetch("http://localhost:5173/api/auth/me");
    expect(noToken.status).toBe(401);

    const badToken = await SELF.fetch("http://localhost:5173/api/auth/me", {
      headers: { Cookie: "eventra_session=invalid.jwt.token" },
    });
    expect(badToken.status).toBe(401);

    // Register normal user
    const regRes = await SELF.fetch("http://localhost:5173/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
      body: JSON.stringify({
        name: "Regular User",
        email: "regular@example.com",
        password: "Password123",
      }),
    });
    const cookie = extractCookie(regRes);

    // CSRF origin mismatch on cookie-authenticated POST
    const csrfBad = await SELF.fetch("http://localhost:5173/api/auth/logout", {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: "https://evil.example.com",
      },
    });
    expect(csrfBad.status).toBe(403);

    // Missing X-Requested-With on cookie-authenticated state-changing route
    const missingCsrfHeader = await SELF.fetch("http://localhost:5173/api/auth/logout", {
      method: "POST",
      headers: {
        Cookie: cookie,
        Origin: "http://localhost:5173",
      },
    });
    expect(missingCsrfHeader.status).toBe(403);

    // Ordinary user denied admin endpoint
    const adminRes = await SELF.fetch("http://localhost:5173/api/admin/events", {
      headers: { Cookie: cookie },
    });
    expect(adminRes.status).toBe(403);
  });
});
