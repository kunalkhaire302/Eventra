import { loginSchema, registerSchema } from "@eventra/shared";
import type { NextFunction, Request, Response } from "express";
import type { AppBindings } from "../../app.js";
import { SESSION_COOKIE_NAME } from "../../middleware/auth.js";
import { AuthRepository } from "./auth.repository.js";
import { AuthService } from "./auth.service.js";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24;

function isSecureRequest(req: Request): boolean {
  return req.secure || req.protocol === "https" || req.header("x-forwarded-proto") === "https";
}

function buildSessionCookie(token: string, secure: boolean): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_MAX_AGE_SECONDS}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

function buildClearedCookie(secure: boolean): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export class AuthController {
  constructor(private readonly getEnv: () => AppBindings) {}

  private getService(): AuthService {
    const env = this.getEnv();
    return new AuthService(new AuthRepository(env.DB), env.JWT_SECRET);
  }

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = registerSchema.parse(req.body);
      const result = await this.getService().register(parsed);
      res.setHeader("Set-Cookie", buildSessionCookie(result.token, isSecureRequest(req)));
      res.status(201).json({
        success: true,
        message: "Registration successful.",
        data: {
          user: result.user,
          token: result.token,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = loginSchema.parse(req.body);
      const result = await this.getService().login(parsed);
      res.setHeader("Set-Cookie", buildSessionCookie(result.token, isSecureRequest(req)));
      res.status(200).json({
        success: true,
        message: "Login successful.",
        data: {
          user: result.user,
          token: result.token,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  me = (req: Request, res: Response): void => {
    res.status(200).json({
      success: true,
      data: {
        user: req.user,
      },
    });
  };

  logout = (req: Request, res: Response): void => {
    res.setHeader("Set-Cookie", buildClearedCookie(isSecureRequest(req)));
    res.status(200).json({
      success: true,
      message: "Logged out successfully.",
      data: { loggedOut: true },
    });
  };
}
