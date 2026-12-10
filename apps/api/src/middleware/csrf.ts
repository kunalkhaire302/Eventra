import { ERROR_CODES } from "@eventra/shared";
import type { NextFunction, Request, Response } from "express";
import type { AppBindings } from "../app.js";
import { AppError } from "../errors/AppError.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(";")) {
    const eqIndex = part.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const value = part.slice(eqIndex + 1).trim();
    if (key) {
      cookies[key] = decodeURIComponent(value);
    }
  }
  return cookies;
}

function normalizeOrigin(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

export function createCsrfOriginMiddleware(getEnv: () => AppBindings) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (SAFE_METHODS.has(req.method.toUpperCase())) {
      next();
      return;
    }

    const authHeader = req.header("authorization");
    const cookies = parseCookieHeader(req.header("cookie"));
    const hasSessionCookie = Boolean(cookies["eventra_session"]);

    // Requests explicitly authenticated with Bearer token without cookies are not CSRF-vulnerable
    if (authHeader?.startsWith("Bearer ") && !hasSessionCookie) {
      next();
      return;
    }

    const env = getEnv();
    const allowedOrigins = new Set<string>();
    for (const h of [req.header("x-forwarded-host"), req.get("host")]) {
      if (h) {
        const cleanHost = h.split(",")[0]?.trim();
        if (cleanHost) {
          allowedOrigins.add(`http://${cleanHost}`);
          allowedOrigins.add(`https://${cleanHost}`);
        }
      }
    }
    const configuredOrigin = normalizeOrigin(env.APP_ORIGIN);
    if (configuredOrigin) {
      allowedOrigins.add(configuredOrigin);
    }

    const originHeader = normalizeOrigin(req.header("origin"));
    const refererOrigin = normalizeOrigin(req.header("referer"));
    const requestOrigin = originHeader ?? refererOrigin;

    if (requestOrigin && !allowedOrigins.has(requestOrigin)) {
      next(
        new AppError(
          403,
          ERROR_CODES.CSRF_VALIDATION_FAILED,
          "Cross-origin state-changing request rejected.",
        ),
      );
      return;
    }

    // Require explicit same-origin custom header on authenticated cookie mutations
    if (hasSessionCookie && req.header("x-requested-with") !== "Eventra") {
      next(
        new AppError(
          403,
          ERROR_CODES.CSRF_VALIDATION_FAILED,
          "Missing CSRF verification header.",
        ),
      );
      return;
    }

    next();
  };
}
