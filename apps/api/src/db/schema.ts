import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["USER", "ADMIN"] }).notNull().default("USER"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const events = sqliteTable("events", {
  id: text("id").primaryKey(),
  eventCode: text("event_code").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  venue: text("venue").notNull(),
  category: text("category", {
    enum: ["CONCERT", "CONFERENCE", "SPORTS", "THEATRE", "WORKSHOP", "FESTIVAL", "OTHER"],
  }).notNull(),
  startsAt: text("starts_at").notNull(),
  ticketPriceMinor: integer("ticket_price_minor").notNull(),
  totalSeats: integer("total_seats").notNull(),
  availableSeats: integer("available_seats").notNull(),
  imageUrl: text("image_url"),
  createdBy: text("created_by")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),
  deletedAt: text("deleted_at"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const bookings = sqliteTable("bookings", {
  id: text("id").primaryKey(),
  bookingReference: text("booking_reference").notNull().unique(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),
  eventId: text("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "restrict" }),
  tickets: integer("tickets").notNull(),
  unitPriceMinor: integer("unit_price_minor").notNull(),
  totalPriceMinor: integer("total_price_minor").notNull(),
  status: text("status", { enum: ["CONFIRMED", "CANCELLED"] })
    .notNull()
    .default("CONFIRMED"),
  bookedAt: text("booked_at").notNull(),
  cancelledAt: text("cancelled_at"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const rateLimits = sqliteTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAtMs: integer("reset_at_ms").notNull(),
});
