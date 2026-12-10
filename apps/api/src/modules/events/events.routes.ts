import { Router } from "express";
import type { AppBindings } from "../../app.js";
import { requireAdmin, requireAuth } from "../../middleware/auth.js";
import { BookingsController } from "../bookings/bookings.controller.js";
import { EventsController } from "./events.controller.js";

export function createEventsRouter(getEnv: () => AppBindings): Router {
  const router = Router();
  const controller = new EventsController(getEnv);
  const bookingsController = new BookingsController(getEnv);
  const auth = requireAuth(getEnv);

  router.use(auth);

  // Static /search route must precede /:id
  router.get("/search", controller.search);
  router.get("/", controller.listUpcoming);
  router.get("/:id", controller.getById);

  router.post("/:id/book", bookingsController.book);

  router.post("/", requireAdmin, controller.create);
  router.put("/:id", requireAdmin, controller.update);
  router.delete("/:id", requireAdmin, controller.delete);
  router.post("/:id/add-seats", requireAdmin, controller.addSeats);

  return router;
}

export function createAdminRouter(getEnv: () => AppBindings): Router {
  const router = Router();
  const controller = new EventsController(getEnv);

  router.use(requireAuth(getEnv), requireAdmin);
  router.get("/events", controller.adminOverview);

  return router;
}
