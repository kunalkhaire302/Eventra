# Eventra — Requirements Traceability Matrix

Authoritative sources:
1. Official Incubyte Assessment PDF: `TDD Kata: Event Ticket Booking System`
2. Infrastructure Override: Cloudflare Full-Stack Deployment (Workers + D1 + Workers Static Assets)
3. Master Development Prompt

> Status values: `PENDING`, `IN_PROGRESS`, `VERIFIED`, `BLOCKED`
> No requirement is marked `VERIFIED` until implemented and verified by automated tests and/or live execution.

| Req ID | Official Assessment / Override Requirement | Backend Implementation | Frontend Implementation | Database Implementation | Automated Test Reference | Verification Status |
|---|---|---|---|---|---|---|
| REQ-001 | React, HTML5, CSS3, Tailwind CSS SPA frontend | N/A | `apps/web` (React 19, Vite, Tailwind CSS) | N/A | `apps/web/src/tests/*`, `e2e/*` | PENDING |
| REQ-002 | RESTful backend API using Node.js/TypeScript + Express.js on Cloudflare Workers | `apps/api/src/worker.ts`, `apps/api/src/app.ts` (`httpServerHandler`) | Relative `/api/*` client in `apps/web/src/lib/api.ts` | D1 binding `DB` | `apps/api/tests/*` | PENDING |
| REQ-003 | Persistent relational database (Cloudflare D1 / SQLite, not in-memory) | `apps/api/src/db/*` (Drizzle ORM + parameterized D1 SQL) | N/A | `apps/api/migrations/*.sql` on D1 | `apps/api/tests/integration/*` | PENDING |
| REQ-004 | User registration (`POST /api/auth/register`) | `apps/api/src/modules/auth/*` | `apps/web/src/pages/RegisterPage.tsx` | `users` table (unique email, role `'USER'`) | `apps/api/tests/integration/auth.test.ts` | PENDING |
| REQ-005 | User login (`POST /api/auth/login`) & JWT auth | `apps/api/src/modules/auth/*` (`jose` HS256 JWT in HTTP-only cookie) | `apps/web/src/pages/LoginPage.tsx`, `AuthContext` | `users` table + `rate_limits` table | `apps/api/tests/integration/auth.test.ts` | PENDING |
| REQ-006 | Role-based authorization (USER vs ADMIN) | `apps/api/src/middleware/auth.ts` (`requireAuth`, `requireAdmin`) | `apps/web/src/routes/ProtectedRoute.tsx` | `users.role` CHECK (`USER`, `ADMIN`) | `apps/api/tests/integration/rbac.test.ts`, `e2e/security.spec.ts` | PENDING |
| REQ-007 | View upcoming events (`GET /api/events`) | `apps/api/src/modules/events/*` (`starts_at > now`, `deleted_at IS NULL`) | `apps/web/src/pages/EventsPage.tsx` | `events` table + `idx_events_starts_at` | `apps/api/tests/integration/events.test.ts` | PENDING |
| REQ-008 | Search & filter events (`GET /api/events/search`) by name, venue, category, date range, price range | `apps/api/src/modules/events/events.service.ts` | `apps/web/src/features/events/EventFilters.tsx` | Parameterized D1 SQL + indexes | `apps/api/tests/integration/events-search.test.ts` | PENDING |
| REQ-009 | Admin create event (`POST /api/events`) | `apps/api/src/modules/events/*` | `apps/web/src/pages/admin/AdminEventNewPage.tsx` | `events` table + unique `event_code` | `apps/api/tests/integration/events-admin.test.ts` | PENDING |
| REQ-010 | Admin update event (`PUT /api/events/:id`) | `apps/api/src/modules/events/*` | `apps/web/src/pages/admin/AdminEventEditPage.tsx` | `events` table (preserves booking prices) | `apps/api/tests/integration/events-admin.test.ts` | PENDING |
| REQ-011 | Admin delete event (`DELETE /api/events/:id`) | `apps/api/src/modules/events/*` (soft-delete only if 0 confirmed bookings) | `apps/web/src/features/admin/DeleteEventDialog.tsx` | `events.deleted_at` + trigger/guard | `apps/api/tests/integration/events-admin.test.ts` | PENDING |
| REQ-012 | Unique event code across all events | `apps/api/src/modules/events/*` (trim + uppercase normalize) | Form error handling preserving inputs | `UNIQUE` index on `events.event_code` | `apps/api/tests/integration/events-admin.test.ts` | PENDING |
| REQ-013 | Admin add seats (`POST /api/events/:id/add-seats`) | `apps/api/src/modules/events/*` (atomic SQL update) | `apps/web/src/features/admin/AddSeatsDialog.tsx` | Atomic `total_seats` + `available_seats` update | `apps/api/tests/integration/add-seats.test.ts` | PENDING |
| REQ-014 | Book tickets (`POST /api/events/:id/book`) | `apps/api/src/modules/bookings/*` (atomic D1 batch / SQL trigger) | `apps/web/src/pages/EventDetailsPage.tsx` | `bookings` table + inventory triggers + CHECK constraints | `apps/api/tests/integration/bookings.test.ts`, `apps/api/tests/concurrency/*` | PENDING |
| REQ-015 | Positive whole-number ticket quantities (<= available seats) | Zod integer validation + DB CHECK + trigger | Stepper + accessible numeric input | `CHECK(tickets >= 1)` + atomic decrement guard | `apps/api/tests/integration/bookings.test.ts` | PENDING |
| REQ-016 | Prevent booking past or started events | Server UTC check + DB trigger `starts_at > current_utc` | Disabled button + "Event started" badge | SQL trigger check against UTC timestamp | `apps/api/tests/integration/bookings.test.ts` | PENDING |
| REQ-017 | Historical booking price preservation | Captures `ticket_price_minor` at booking time in `unit_price_minor` & `total_price_minor` | Displays `totalPriceMinor` from booking record | `bookings.unit_price_minor`, `bookings.total_price_minor` | `apps/api/tests/integration/bookings.test.ts` | PENDING |
| REQ-018 | View logged-in user's bookings (`GET /api/bookings/me`) | `apps/api/src/modules/bookings/*` | `apps/web/src/pages/BookingsPage.tsx` | `bookings` joined with `events` indexed by `user_id, booked_at` | `apps/api/tests/integration/bookings.test.ts` | PENDING |
| REQ-019 | Cancel booking (`POST /api/bookings/:id/cancel`) — owner only, before event start, no double-cancel, restore seats | `apps/api/src/modules/bookings/*` (atomic conditional UPDATE + trigger) | `apps/web/src/features/bookings/CancelBookingDialog.tsx` | Atomic `status` transition + trigger restoring `available_seats` | `apps/api/tests/integration/cancellations.test.ts`, `apps/api/tests/concurrency/*` | PENDING |
| REQ-020 | Concurrency & overbooking protection under parallel requests | D1 single-writer atomic SQL + triggers + batch | Disabled submit during mutation | D1 SQLite atomic constraints & triggers | `apps/api/tests/concurrency/*`, staging concurrency script | PENDING |
| REQ-021 | Security controls (PBKDF2-SHA256, HTTP-only JWT cookie, CSRF/Origin check, rate limit, Helmet-equivalent headers, no-store on auth/bookings) | `apps/api/src/middleware/*`, `apps/api/src/utils/crypto.ts` | Credentialed fetch + CSRF header + role guards | `rate_limits` table in D1 | `apps/api/tests/integration/security.test.ts` | PENDING |
| REQ-022 | Genuine Red-Green-Refactor TDD Git history + AI co-authorship trailers | All modules | All UI/tests | All migrations/triggers | Git log | PENDING |
| REQ-023 | Complete AI conversation history in `prompts/`, `README.md` with `## My AI Usage`, test report, screenshots | N/A | N/A | N/A | `reports/TEST_REPORT.md`, `docs/screenshots/*` | PENDING |
| REQ-024 | Cloudflare single-origin deployment (staging + production) with live verification | `wrangler.jsonc`, `apps/api` Worker | `apps/web/dist` Workers Static Assets | `eventra-staging-db` & `eventra-production-db` | Staging concurrency + live smoke tests | PENDING |
