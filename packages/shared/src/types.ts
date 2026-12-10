import type { BookingStatus, ErrorCode, EventCategory, UserRole } from "./constants.js";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface EventRecord {
  id: string;
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  ticketPriceMinor: number;
  totalSeats: number;
  availableSeats: number;
  imageUrl: string | null;
  createdBy: string;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookingRecord {
  id: string;
  bookingReference: string;
  userId: string;
  eventId: string;
  tickets: number;
  unitPriceMinor: number;
  totalPriceMinor: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  event?: {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: EventCategory;
    startsAt: string;
    imageUrl: string | null;
    deletedAt: string | null;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface AdminOverviewMetrics {
  totalEvents: number;
  upcomingEvents: number;
  soldOutUpcomingEvents: number;
  confirmedTicketCount: number;
  availableTicketInventory: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: unknown;
  };
}
