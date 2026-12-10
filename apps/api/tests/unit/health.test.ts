import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

describe("Worker health & readiness", () => {
  it("returns ok on GET /api/health", async () => {
    const res = await SELF.fetch("http://localhost/api/health");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { success: boolean; data: { status: string } };
    expect(body.success).toBe(true);
    expect(body.data.status).toBe("ok");
  });

  it("verifies D1 connectivity on GET /api/ready", async () => {
    const res = await SELF.fetch("http://localhost/api/ready");
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      success: boolean;
      data: { status: string; database: string };
    };
    expect(body.success).toBe(true);
    expect(body.data.database).toBe("connected");
  });

  it("returns JSON 404 for unknown /api/* routes", async () => {
    const res = await SELF.fetch("http://localhost/api/does-not-exist");
    expect(res.status).toBe(404);
    const body = (await res.json()) as { success: boolean; error: { code: string } };
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("NOT_FOUND");
  });
});
