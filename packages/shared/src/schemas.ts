import { z } from "zod";
import {
  EVENT_CATEGORIES,
  MAX_SEARCH_LIMIT,
  MAX_SEATS_CAPACITY,
  MAX_TICKET_PRICE_MINOR,
} from "./constants.js";

export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

export const normalizeEventCode = (code: string): string => code.trim().toUpperCase();

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters.")
      .max(100, "Name must be at most 100 characters."),
    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .max(254, "Email address is too long.")
      .transform(normalizeEmail),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password must be at most 128 characters.")
      .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), {
        message: "Password must include at least one letter and one number.",
      }),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .transform(normalizeEmail),
    password: z.string().min(1, "Password is required.").max(128, "Password is too long."),
  })
  .strict();

const optionalImageUrlSchema = z
  .string()
  .trim()
  .max(500, "Image URL is too long.")
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/images/") ||
      /^https:\/\/[^\s/$.?#].[^\s]*$/i.test(val),
    { message: "Image URL must be an HTTPS URL or an approved local /images/ path." },
  )
  .optional()
  .nullable()
  .transform((val) => (val && val.trim().length > 0 ? val.trim() : null));

const isoUtcDateTimeSchema = z
  .string()
  .trim()
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Invalid date and time format.",
  })
  .transform((val) => new Date(val).toISOString());

export const createEventSchema = z
  .object({
    eventCode: z
      .string()
      .trim()
      .min(2, "Event code must be at least 2 characters.")
      .max(32, "Event code must be at most 32 characters.")
      .regex(
        /^[A-Za-z0-9_-]+$/,
        "Event code may only contain letters, numbers, hyphens, and underscores.",
      )
      .transform(normalizeEventCode),
    name: z
      .string()
      .trim()
      .min(3, "Event name must be at least 3 characters.")
      .max(140, "Event name must be at most 140 characters."),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters.")
      .max(4000, "Description must be at most 4000 characters."),
    venue: z
      .string()
      .trim()
      .min(2, "Venue must be at least 2 characters.")
      .max(160, "Venue must be at most 160 characters."),
    category: z.preprocess(
      (v) => (typeof v === "string" ? v.trim().toUpperCase() : v),
      z.enum(EVENT_CATEGORIES),
    ),
    startsAt: isoUtcDateTimeSchema,
    ticketPriceMinor: z
      .number()
      .int("Ticket price must be a whole number in paise.")
      .min(0, "Ticket price cannot be negative.")
      .max(MAX_TICKET_PRICE_MINOR, "Ticket price exceeds maximum limit."),
    totalSeats: z
      .number()
      .int("Seat capacity must be a whole number.")
      .min(1, "Total seats must be at least 1.")
      .max(MAX_SEATS_CAPACITY, "Total seats exceeds maximum capacity limit."),
    imageUrl: optionalImageUrlSchema,
  })
  .strict();

export const updateEventSchema = z
  .object({
    eventCode: z
      .string()
      .trim()
      .min(2, "Event code must be at least 2 characters.")
      .max(32, "Event code must be at most 32 characters.")
      .regex(
        /^[A-Za-z0-9_-]+$/,
        "Event code may only contain letters, numbers, hyphens, and underscores.",
      )
      .transform(normalizeEventCode)
      .optional(),
    name: z
      .string()
      .trim()
      .min(3, "Event name must be at least 3 characters.")
      .max(140, "Event name must be at most 140 characters.")
      .optional(),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters.")
      .max(4000, "Description must be at most 4000 characters.")
      .optional(),
    venue: z
      .string()
      .trim()
      .min(2, "Venue must be at least 2 characters.")
      .max(160, "Venue must be at most 160 characters.")
      .optional(),
    category: z
      .preprocess(
        (v) => (typeof v === "string" ? v.trim().toUpperCase() : v),
        z.enum(EVENT_CATEGORIES),
      )
      .optional(),
    startsAt: isoUtcDateTimeSchema.optional(),
    ticketPriceMinor: z
      .number()
      .int("Ticket price must be a whole number in paise.")
      .min(0, "Ticket price cannot be negative.")
      .max(MAX_TICKET_PRICE_MINOR, "Ticket price exceeds maximum limit.")
      .optional(),
    imageUrl: optionalImageUrlSchema,
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update.",
  });

export const addSeatsSchema = z
  .object({
    seats: z
      .number({ message: "Seats must be a positive whole number." })
      .int("Seats must be a whole number.")
      .min(1, "Seats to add must be at least 1.")
      .max(MAX_SEATS_CAPACITY, "Seats to add exceeds maximum capacity limit."),
  })
  .strict();

export const bookTicketsSchema = z
  .object({
    tickets: z
      .number({ message: "Tickets must be a positive whole number." })
      .int("Ticket quantity must be a whole number.")
      .min(1, "You must book at least 1 ticket.")
      .max(MAX_SEATS_CAPACITY, "Requested ticket quantity exceeds system limits."),
  })
  .strict();

const parseOptionalQueryNumber = (val: unknown): number | undefined => {
  if (val === undefined || val === null || val === "") return undefined;
  if (typeof val === "number") return val;
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!/^\d+(\.\d+)?$/.test(trimmed)) return Number.NaN;
    return Number(trimmed);
  }
  return Number.NaN;
};

const parseOptionalInt = (val: unknown): number | undefined => {
  if (val === undefined || val === null || val === "") return undefined;
  if (typeof val === "number") return val;
  if (typeof val === "string" && /^\d+$/.test(val.trim())) {
    return Number(val.trim());
  }
  return Number.NaN;
};

export const eventSearchSchema = z
  .object({
    q: z.string().trim().max(120).optional(),
    name: z.string().trim().max(120).optional(),
    venue: z.string().trim().max(120).optional(),
    category: z
      .preprocess(
        (v) => (typeof v === "string" && v.trim() !== "" ? v.trim().toUpperCase() : undefined),
        z.enum(EVENT_CATEGORIES).optional(),
      ),
    startDate: z
      .string()
      .trim()
      .optional()
      .refine((v) => !v || !Number.isNaN(Date.parse(v)), {
        message: "Invalid startDate parameter.",
      }),
    endDate: z
      .string()
      .trim()
      .optional()
      .refine((v) => !v || !Number.isNaN(Date.parse(v)), {
        message: "Invalid endDate parameter.",
      }),
    minPrice: z.preprocess(
      parseOptionalQueryNumber,
      z.number().finite("Invalid minPrice.").min(0, "minPrice cannot be negative.").optional(),
    ),
    maxPrice: z.preprocess(
      parseOptionalQueryNumber,
      z.number().finite("Invalid maxPrice.").min(0, "maxPrice cannot be negative.").optional(),
    ),
    availableOnly: z
      .preprocess(
        (v) => (v === "true" || v === true ? true : v === "false" || v === false ? false : undefined),
        z.boolean().optional(),
      ),
    sort: z
      .enum(["date_asc", "date_desc", "price_asc", "price_desc"])
      .optional()
      .default("date_asc"),
    page: z.preprocess(parseOptionalInt, z.number().int().min(1).optional().default(1)),
    limit: z.preprocess(
      parseOptionalInt,
      z.number().int().min(1).max(MAX_SEARCH_LIMIT).optional().default(12),
    ),
  })
  .superRefine((data, ctx) => {
    if (data.minPrice !== undefined && data.maxPrice !== undefined && data.minPrice > data.maxPrice) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["minPrice"],
        message: "minPrice cannot exceed maxPrice.",
      });
    }
    if (data.startDate && data.endDate) {
      if (Date.parse(data.startDate) > Date.parse(data.endDate)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["startDate"],
          message: "startDate cannot be after endDate.",
        });
      }
    }
  });
