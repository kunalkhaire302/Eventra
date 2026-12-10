import type { NextFunction, Request, Response } from "express";

export interface RequestContext {
  requestId: string;
  startedAtMs: number;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      ctx?: RequestContext;
    }
  }
}

export function requestContextMiddleware(req: Request, res: Response, next: NextFunction): void {
  const requestId = req.header("x-request-id") || crypto.randomUUID();
  const startedAtMs = Date.now();
  const fullPath = req.originalUrl.split("?")[0] || req.path;
  req.ctx = { requestId, startedAtMs };
  res.setHeader("X-Request-Id", requestId);

  res.on("finish", () => {
    const durationMs = Date.now() - startedAtMs;
    const logPayload = {
      level: res.statusCode >= 500 ? "error" : "info",
      requestId,
      method: req.method,
      path: fullPath,
      status: res.statusCode,
      durationMs,
    };
    if (res.statusCode >= 500) {
      console.error(JSON.stringify(logPayload));
    } else {
      console.log(JSON.stringify(logPayload));
    }
  });

  next();
}
