import type { BookingRecord } from "@eventra/shared";
import { apiRequest } from "../lib/api.js";

export const bookingsService = {
  async book(eventId: string, tickets: number): Promise<BookingRecord> {
    const res = await apiRequest<BookingRecord>(`/api/events/${eventId}/book`, {
      method: "POST",
      body: { tickets },
    });
    return res.data;
  },

  async myBookings(signal?: AbortSignal): Promise<BookingRecord[]> {
    const res = await apiRequest<{ bookings: BookingRecord[] }>("/api/bookings/me", { signal });
    return res.data.bookings;
  },

  async getById(id: string, signal?: AbortSignal): Promise<BookingRecord> {
    const res = await apiRequest<BookingRecord>(`/api/bookings/${id}`, { signal });
    return res.data;
  },

  async cancel(bookingId: string): Promise<BookingRecord> {
    const res = await apiRequest<BookingRecord>(`/api/bookings/${bookingId}/cancel`, {
      method: "POST",
    });
    return res.data;
  },
};
