import { describe, expect, it } from "vitest";
import { AppError } from "../../src/errors/AppError.js";
import { mapSqliteDomainError } from "../../src/errors/sqliteErrors.js";

describe("SQLite constraint & trigger error mapping", () => {
  it("passes through existing AppError instances", () => {
    const original = new AppError(400, "VALIDATION_ERROR", "Bad");
    expect(mapSqliteDomainError(original)).toBe(original);
  });

  it("maps UNIQUE email and event_code constraint errors", () => {
    const emailErr = mapSqliteDomainError(new Error("UNIQUE constraint failed: users.email"));
    expect(emailErr?.statusCode).toBe(409);
    expect(emailErr?.code).toBe("EMAIL_ALREADY_EXISTS");

    const codeErr = mapSqliteDomainError(
      new Error("UNIQUE constraint failed: events.event_code"),
      "EVT-01",
    );
    expect(codeErr?.statusCode).toBe(409);
    expect(codeErr?.code).toBe("EVENT_CODE_ALREADY_EXISTS");
    expect(codeErr?.message).toContain("EVT-01");
  });

  it("maps all trigger RAISE(ABORT, ...) error markers", () => {
    const cases: Array<[string, number, string]> = [
      ["ERR_EVENT_STARTED", 409, "EVENT_STARTED"],
      ["ERR_SOLD_OUT", 409, "SOLD_OUT"],
      ["ERR_INSUFFICIENT_SEATS", 409, "INSUFFICIENT_SEATS"],
      ["ERR_EVENT_DELETED", 404, "NOT_FOUND"],
      ["ERR_EVENT_NOT_FOUND", 404, "NOT_FOUND"],
      ["ERR_ALREADY_CANCELLED", 409, "ALREADY_CANCELLED"],
      ["ERR_EVENT_HAS_CONFIRMED_BOOKINGS", 409, "EVENT_HAS_CONFIRMED_BOOKINGS"],
      ["ERR_EVENT_PAST_RESCHEDULE", 409, "EVENT_PAST_RESCHEDULE"],
    ];

    for (const [marker, expectedStatus, expectedCode] of cases) {
      const mapped = mapSqliteDomainError(new Error(`SQLITE_ABORT: ${marker}`));
      expect(mapped?.statusCode).toBe(expectedStatus);
      expect(mapped?.code).toBe(expectedCode);
    }

    expect(mapSqliteDomainError(new Error("Some unrelated SQLite failure"))).toBeNull();
  });
});
