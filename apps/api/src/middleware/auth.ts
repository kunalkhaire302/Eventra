import { ERROR_CODES, type PublicUser } from "@eventra/shared";
import type { NextFunction, Request, Response } from "express";
import type { AppBindings } from "../app.js";
import { AppError } from "../errors/AppError.js";
import { verifyJwt } from "../utils/crypto.js";
import { parseCookieHeader } from "./csrf.js";
import { noStoreMiddleware } from "./securityHeaders.js";

export const SESSION_COOKIE_NAME = "eventra_session";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: PublicUser;
    }
  }
}

function extractToken(req: Request): string | null {
  const authHeader = req.header("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookies = parseCookieHeader(req.header("cookie"));
  return cookies[SESSION_COOKIE_NAME] || null;
}

export function requireAuth(getEnv: () => AppBindings) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    noStoreMiddleware(req, res, () => undefined);
    try {
      const token = extractToken(req);
      if (!token) {
        throw new AppError(
          401,
          ERROR_CODES.UNAUTHORIZED,
          "Authentication is required to access this resource.",
        );
      }

      const env = getEnv();
      const claims = await verifyJwt(token, env.JWT_SECRET);
      if (!claims) {
        throw new AppError(401, ERROR_CODES.UNAUTHORIZED, "Invalid or expired session token.");
      }

      const userRow = await env.DB.prepare(
        "SELECT id, name, email, role, created_at FROM users WHERE id = ?1",
      )
        .bind(claims.sub)
        .first<{
          id: string;
          name: string;
          email: string;
          role: "USER" | "ADMIN";
          created_at: string;
        }>();

      if (!userRow) {
        throw new AppError(401, ERROR_CODES.UNAUTHORIZED, "User session is no longer valid.");
      }

      req.user = {
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        role: userRow.role,
        createdAt: userRow.created_at,
      };
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(new AppError(401, ERROR_CODES.UNAUTHORIZED, "Authentication is required."));
    return;
  }
  if (req.user.role !== "ADMIN") {
    next(new AppError(403, ERROR_CODES.FORBIDDEN, "Administrator privileges are required."));
    return;
  }
  next();
}
