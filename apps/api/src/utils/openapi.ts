export const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "Eventra Event Ticket Booking API",
    version: "1.0.0",
    description:
      "RESTful API for Eventra running on Express.js + Cloudflare Workers + Cloudflare D1.",
  },
  servers: [{ url: "/api" }],
  paths: {
    "/health": { get: { summary: "Worker liveness check" } },
    "/ready": { get: { summary: "D1 database readiness check" } },
    "/auth/register": { post: { summary: "Register a standard USER account" } },
    "/auth/login": { post: { summary: "Authenticate and set HTTP-only JWT cookie" } },
    "/auth/logout": { post: { summary: "Clear session cookie" } },
    "/auth/me": { get: { summary: "Restore current authenticated user" } },
    "/events": {
      get: { summary: "List upcoming non-deleted events" },
      post: { summary: "Create event (ADMIN)" },
    },
    "/events/search": { get: { summary: "Server-side search, filter, sort, and pagination" } },
    "/events/{id}": {
      get: { summary: "Get event details" },
      put: { summary: "Update event details (ADMIN)" },
      delete: { summary: "Soft-delete event when no confirmed bookings exist (ADMIN)" },
    },
    "/events/{id}/add-seats": { post: { summary: "Atomically add seat inventory (ADMIN)" } },
    "/events/{id}/book": { post: { summary: "Atomically book tickets and decrement inventory" } },
    "/bookings/me": { get: { summary: "Get authenticated user's booking history" } },
    "/bookings/{id}": { get: { summary: "Get single booking owned by current user" } },
    "/bookings/{id}/cancel": { post: { summary: "Atomically cancel booking (owner only)" } },
    "/admin/events": { get: { summary: "Admin event list and overview metrics (ADMIN)" } },
  },
} as const;
