import { Router } from "express";
import type { AppBindings } from "../../app.js";
import { requireAuth } from "../../middleware/auth.js";
import { createRateLimiter } from "../../middleware/rateLimiter.js";
import { noStoreMiddleware } from "../../middleware/securityHeaders.js";
import { AuthController } from "./auth.controller.js";

export function createAuthRouter(getEnv: () => AppBindings): Router {
  const router = Router();
  const controller = new AuthController(getEnv);
  const authRateLimit = createRateLimiter(getEnv, {
    scope: "auth",
    maxRequests: 10,
    windowMs: 60_000,
  });

  router.use(noStoreMiddleware);
  router.post("/register", authRateLimit, controller.register);
  router.post("/login", authRateLimit, controller.login);
  router.post("/logout", controller.logout);
  router.get("/me", requireAuth(getEnv), controller.me);

  return router;
}
