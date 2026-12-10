import { bookTicketsSchema } from "@eventra/shared";
import type { NextFunction, Request, Response } from "express";
import type { AppBindings } from "../../app.js";
import { BookingsRepository } from "./bookings.repository.js";
import { BookingsService } from "./bookings.service.js";

export class BookingsController {
  constructor(private readonly getEnv: () => AppBindings) {}

  private getService(): BookingsService {
    return new BookingsService(new BookingsRepository(this.getEnv().DB));
  }

  book = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = bookTicketsSchema.parse(req.body);
      const booking = await this.getService().bookTickets({
        userId: req.user!.id,
        eventId: String(req.params["id"]),
        tickets: parsed.tickets,
      });
      res.status(201).json({
        success: true,
        message: "Booking confirmed successfully.",
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  };

  myBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const bookings = await this.getService().getMyBookings(req.user!.id);
      res.status(200).json({
        success: true,
        data: { bookings },
      });
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const booking = await this.getService().getBookingByIdForUser(
        String(req.params["id"]),
        req.user!.id,
      );
      res.status(200).json({
        success: true,
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  };

  cancel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const booking = await this.getService().cancelBooking(
        String(req.params["id"]),
        req.user!.id,
      );
      res.status(200).json({
        success: true,
        message: "Booking cancelled and seats restored.",
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  };
}
