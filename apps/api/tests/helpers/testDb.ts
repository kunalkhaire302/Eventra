import { env, SELF } from "cloudflare:test";
import { hashPassword, signJwt } from "../../src/utils/crypto.js";

export interface TestEnv {
  DB: D1Database;
  JWT_SECRET: string;
}

export function getTestEnv(): TestEnv {
  return env as unknown as TestEnv;
}

export async function resetDatabase(): Promise<void> {
  const { DB } = getTestEnv();
  await DB.batch([
    DB.prepare("DELETE FROM bookings"),
    DB.prepare("DELETE FROM events"),
    DB.prepare("DELETE FROM users"),
    DB.prepare("DELETE FROM rate_limits"),
  ]);
}

export async function seedUser(params: {
  name: string;
  email: string;
  password?: string;
  role: "USER" | "ADMIN";
}): Promise<{ id: string; email: string; role: "USER" | "ADMIN"; cookie: string; token: string }> {
  const { DB, JWT_SECRET } = getTestEnv();
  const id = crypto.randomUUID();
  const normalizedEmail = params.email.trim().toLowerCase();
  const passwordHash = await hashPassword(params.password ?? "Password123");
  const nowIso = new Date().toISOString();

  await DB.prepare(
    `INSERT INTO users (id, name, email, password_hash, role, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6)`,
  )
    .bind(id, params.name, normalizedEmail, passwordHash, params.role, nowIso)
    .run();

  const token = await signJwt({ sub: id, email: normalizedEmail, role: params.role }, JWT_SECRET);
  return {
    id,
    email: normalizedEmail,
    role: params.role,
    token,
    cookie: `eventra_session=${encodeURIComponent(token)}`,
  };
}

export function futureIso(daysFromNow: number, extraMinutes = 0): string {
  return new Date(Date.now() + daysFromNow * 86_400_000 + extraMinutes * 60_000).toISOString();
}

export function pastIso(hoursAgo: number): string {
  return new Date(Date.now() - hoursAgo * 3_600_000).toISOString();
}

export async function apiFetch(
  path: string,
  options: {
    method?: string;
    cookie?: string;
    token?: string;
    body?: unknown;
    headers?: Record<string, string>;
  } = {},
): Promise<Response> {
  const headers: Record<string, string> = {
    Origin: "http://localhost:5173",
    "X-Requested-With": "Eventra",
    ...(options.headers ?? {}),
  };
  if (options.cookie) headers["Cookie"] = options.cookie;
  if (options.token) headers["Authorization"] = `Bearer ${options.token}`;
  if (options.body !== undefined) headers["Content-Type"] = "application/json";

  return SELF.fetch(`http://localhost:5173${path}`, {
    method: options.method ?? "GET",
    headers,
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });
}
