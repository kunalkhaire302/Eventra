import {
  addSeatsSchema,
  createEventSchema,
  eventSearchSchema,
  updateEventSchema,
} from "@eventra/shared";
import type { NextFunction, Request, Response } from "express";
import type { AppBindings } from "../../app.js";
import { EventsRepository } from "./events.repository.js";
import { EventsService } from "./events.service.js";

export class EventsController {
  constructor(private readonly getEnv: () => AppBindings) {}

  private getService(): EventsService {
    return new EventsService(new EventsRepository(this.getEnv().DB));
  }

  listUpcoming = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const events = await this.getService().listUpcoming();
      res.status(200).json({
        success: true,
        data: { events },
      });
    } catch (error) {
      next(error);
    }
  };

  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = eventSearchSchema.parse(req.query);
      const result = await this.getService().searchUpcoming(parsed);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const event = await this.getService().getById(String(req.params["id"]));
      res.status(200).json({
        success: true,
        data: event,
      });
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = createEventSchema.parse(req.body);
      const created = await this.getService().create(parsed, req.user!.id);
      res.status(201).json({
        success: true,
        message: "Event created successfully.",
        data: created,
      });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = updateEventSchema.parse(req.body);
      const updated = await this.getService().update(String(req.params["id"]), parsed);
      res.status(200).json({
        success: true,
        message: "Event updated successfully.",
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.getService().delete(String(req.params["id"]));
      res.status(200).json({
        success: true,
        message: "Event deleted successfully.",
        data: { deleted: true },
      });
    } catch (error) {
      next(error);
    }
  };

  addSeats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = addSeatsSchema.parse(req.body);
      const updated = await this.getService().addSeats(String(req.params["id"]), parsed.seats);
      res.status(200).json({
        success: true,
        message: `Added ${parsed.seats} seats successfully.`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  };

  adminOverview = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.getService().getAdminOverview();
      res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      next(error);
    }
  };
}
