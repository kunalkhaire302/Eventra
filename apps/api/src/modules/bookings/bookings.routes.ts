import { Router } from "express";
import type { AppBindings } from "../../app.js";
import { requireAuth } from "../../middleware/auth.js";
import { noStoreMiddleware } from "../../middleware/securityHeaders.js";
import { BookingsController } from "./bookings.controller.js";

export function createBookingsRouter(getEnv: () => AppBindings): Router {
  const router = Router();
  const controller = new BookingsController(getEnv);

  router.use(noStoreMiddleware, requireAuth(getEnv));
  router.get("/me", controller.myBookings);
  router.get("/:id", controller.getById);
  router.post("/:id/cancel", controller.cancel);

  return router;
}
