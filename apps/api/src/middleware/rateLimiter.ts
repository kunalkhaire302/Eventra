import { ERROR_CODES } from "@eventra/shared";
import type { NextFunction, Request, Response } from "express";
import type { AppBindings } from "../app.js";
import { AppError } from "../errors/AppError.js";

export interface RateLimitOptions {
  scope: string;
  maxRequests: number;
  windowMs: number;
}

function getClientIp(req: Request): string {
  const cfIp = req.header("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const forwarded = req.header("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return "local";
}

export function createRateLimiter(
  getEnv: () => AppBindings,
  options: RateLimitOptions,
) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const env = getEnv();
      const nowMs = Date.now();
      const nextResetMs = nowMs + options.windowMs;
      const key = `${options.scope}:${getClientIp(req)}`;

      const row = await env.DB.prepare(
        `INSERT INTO rate_limits (key, count, reset_at_ms)
         VALUES (?1, 1, ?2)
         ON CONFLICT(key) DO UPDATE SET
           count = CASE WHEN reset_at_ms <= ?3 THEN 1 ELSE count + 1 END,
           reset_at_ms = CASE WHEN reset_at_ms <= ?3 THEN ?2 ELSE reset_at_ms END
         RETURNING count, reset_at_ms`,
      )
        .bind(key, nextResetMs, nowMs)
        .first<{ count: number; reset_at_ms: number }>();

      if (row && row.count > options.maxRequests) {
        const retryAfterSec = Math.max(1, Math.ceil((row.reset_at_ms - nowMs) / 1000));
        res.setHeader("Retry-After", String(retryAfterSec));
        throw new AppError(
          429,
          ERROR_CODES.RATE_LIMIT_EXCEEDED,
          "Too many requests. Please wait before trying again.",
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
