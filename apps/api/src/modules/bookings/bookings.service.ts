import { ERROR_CODES, type BookingRecord } from "@eventra/shared";
import { AppError } from "../../errors/AppError.js";
import { BookingsRepository } from "./bookings.repository.js";

export class BookingsService {
  constructor(private readonly repo: BookingsRepository) {}

  async bookTickets(params: {
    userId: string;
    eventId: string;
    tickets: number;
  }): Promise<BookingRecord> {
    return this.repo.bookTickets({
      userId: params.userId,
      eventId: params.eventId,
      tickets: params.tickets,
      nowIso: new Date().toISOString(),
    });
  }

  async getMyBookings(userId: string): Promise<BookingRecord[]> {
    return this.repo.findByUserId(userId);
  }

  async getBookingByIdForUser(bookingId: string, userId: string): Promise<BookingRecord> {
    const booking = await this.repo.findByIdWithEvent(bookingId);
    if (!booking) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, "Booking not found.");
    }
    if (booking.userId !== userId) {
      throw new AppError(
        403,
        ERROR_CODES.FORBIDDEN,
        "You do not have permission to view this booking.",
      );
    }
    return booking;
  }

  async cancelBooking(bookingId: string, userId: string): Promise<BookingRecord> {
    return this.repo.cancelBooking({
      bookingId,
      userId,
      nowIso: new Date().toISOString(),
    });
  }
}
