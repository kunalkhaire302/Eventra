import { ERROR_CODES } from "@eventra/shared";
import { AppError } from "./AppError.js";

const TRIGGER_ERROR_MAP: Array<[string, number, keyof typeof ERROR_CODES, string]> = [
  [
    "ERR_EVENT_STARTED",
    409,
    "EVENT_STARTED",
    "This event has already started and cannot be modified or booked.",
  ],
  ["ERR_SOLD_OUT", 409, "SOLD_OUT", "This event is sold out."],
  [
    "ERR_INSUFFICIENT_SEATS",
    409,
    "INSUFFICIENT_SEATS",
    "Not enough seats are available for this booking.",
  ],
  ["ERR_EVENT_DELETED", 404, "NOT_FOUND", "Event not found."],
  ["ERR_EVENT_NOT_FOUND", 404, "NOT_FOUND", "Event not found."],
  [
    "ERR_ALREADY_CANCELLED",
    409,
    "ALREADY_CANCELLED",
    "This booking has already been cancelled.",
  ],
  [
    "ERR_EVENT_HAS_CONFIRMED_BOOKINGS",
    409,
    "EVENT_HAS_CONFIRMED_BOOKINGS",
    "Cannot delete an event that has confirmed bookings.",
  ],
  [
    "ERR_EVENT_PAST_RESCHEDULE",
    409,
    "EVENT_PAST_RESCHEDULE",
    "Cannot reschedule an event with confirmed bookings into the past.",
  ],
];

export function mapSqliteDomainError(error: unknown, eventCodeHint?: string): AppError | null {
  if (error instanceof AppError) {
    return error;
  }
  const msg = error instanceof Error ? error.message : String(error);

  if (msg.includes("UNIQUE constraint failed")) {
    if (msg.includes("users.email")) {
      return new AppError(
        409,
        ERROR_CODES.EMAIL_ALREADY_EXISTS,
        "An account with this email already exists.",
      );
    }
    if (msg.includes("event_code")) {
      return new AppError(
        409,
        ERROR_CODES.EVENT_CODE_ALREADY_EXISTS,
        eventCodeHint
          ? `Event code '${eventCodeHint}' is already in use.`
          : "Event code is already in use.",
      );
    }
  }

  for (const [marker, status, codeKey, message] of TRIGGER_ERROR_MAP) {
    if (msg.includes(marker)) {
      return new AppError(status, ERROR_CODES[codeKey], message);
    }
  }

  return null;
}
