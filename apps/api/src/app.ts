import { ERROR_CODES } from "@eventra/shared";
import express, { type Express } from "express";
import { createCsrfOriginMiddleware } from "./middleware/csrf.js";
import { errorHandlerMiddleware } from "./middleware/errorHandler.js";
import { requestContextMiddleware } from "./middleware/requestContext.js";
import { securityHeadersMiddleware } from "./middleware/securityHeaders.js";
import { createAuthRouter } from "./modules/auth/auth.routes.js";
import { createBookingsRouter } from "./modules/bookings/bookings.routes.js";
import { createAdminRouter, createEventsRouter } from "./modules/events/events.routes.js";
import { openApiSpec } from "./utils/openapi.js";

export interface AppBindings {
  DB: D1Database;
  JWT_SECRET: string;
  ENVIRONMENT?: string;
  APP_ORIGIN?: string;
}

export function createApp(getEnv: () => AppBindings): Express {
  const app = express();
  app.disable("x-powered-by");

  app.use(requestContextMiddleware);
  app.use(securityHeadersMiddleware);
  app.use(express.json({ limit: "100kb" }));
  app.use(createCsrfOriginMiddleware(getEnv));

  app.get("/api/health", (_req, res) => {
    const env = getEnv();
    res.json({
      success: true,
      data: {
        status: "ok",
        environment: env.ENVIRONMENT ?? "development",
        timestamp: new Date().toISOString(),
      },
    });
  });

  app.get("/api/ready", async (_req, res, next) => {
    try {
      const env = getEnv();
      await env.DB.prepare("SELECT 1 AS ok").first();
      res.json({
        success: true,
        data: {
          status: "ready",
          database: "connected",
        },
      });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/openapi.json", (_req, res) => {
    res.json(openApiSpec);
  });

  app.use("/api/auth", createAuthRouter(getEnv));
  app.use("/api/events", createEventsRouter(getEnv));
  app.use("/api/bookings", createBookingsRouter(getEnv));
  app.use("/api/admin", createAdminRouter(getEnv));

  app.use("/api/{*splat}", (_req, res) => {
    res.status(404).json({
      success: false,
      error: {
        code: ERROR_CODES.NOT_FOUND,
        message: "API endpoint not found.",
      },
    });
  });

  app.use(errorHandlerMiddleware);
  return app;
}
