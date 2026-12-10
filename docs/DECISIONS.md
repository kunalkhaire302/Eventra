# Architectural Decisions Record (ADR)

## ADR-001: Cloudflare Workers + D1 Full-Stack Single-Origin Architecture
- **Context**: The Infrastructure Override mandates replacing local PostgreSQL/Docker with Cloudflare Workers (Express.js via `httpServerHandler` from `cloudflare:node`), Cloudflare D1 (SQLite engine), and Workers Static Assets.
- **Decision**: Deploy a single-origin modular monolith where the Worker handles `/api/*` first (`run_worker_first: ["/api/*"]`) and falls back to Workers Static Assets (`not_found_handling: "single-page-application"`) for the React SPA.
- **Consequences**: Eliminates CORS complexity, supports `SameSite=Lax` `HttpOnly` cookies cleanly on one origin, requires no local PostgreSQL or Docker for evaluators, and adheres to Incubyte's permitted SQLite database option.

## ADR-002: Database-Native Atomic Consistency on Cloudflare D1
- **Context**: D1 runs on SQLite and does not support `SELECT ... FOR UPDATE` or interactive `BEGIN`/`COMMIT` statements across JS round trips.
- **Decision**: Enforce inventory invariants at the SQLite engine level using:
  1. `CHECK` constraints on `events` (`total_seats >= 0`, `available_seats >= 0`, `available_seats <= total_seats`) and `bookings` (`tickets >= 1`, `unit_price_minor >= 0`, `total_price_minor = unit_price_minor * tickets`).
  2. Atomic `INSERT INTO bookings (...) SELECT ... FROM events WHERE id = ? AND deleted_at IS NULL AND starts_at > ? AND available_seats >= ?` paired with `BEFORE INSERT` / `AFTER INSERT` SQL triggers that validate capacity and decrement `available_seats` within the same implicit SQLite write transaction.
  3. Atomic conditional `UPDATE bookings SET status = 'CANCELLED', cancelled_at = ? WHERE id = ? AND user_id = ? AND status = 'CONFIRMED'` paired with a `BEFORE UPDATE` / `AFTER UPDATE` trigger checking `events.starts_at > cancelled_at` and restoring `available_seats` exactly once.
  4. D1 `batch()` only for single-round-trip compound mutations where needed.
- **Consequences**: Even under concurrent HTTP requests across Workers isolates, D1 serializes writes at the database single-writer layer and guarantees `totalSeats = availableSeats + sum(CONFIRMED tickets)`.

## ADR-003: Password Hashing within Cloudflare Workers Free-Plan Limits
- **Context**: Cloudflare Workers Free Plan limits CPU time to 10ms per request, and `workerd` enforces a maximum of 100,000 iterations on `crypto.subtle.deriveBits` PBKDF2. Pure-JS `bcryptjs` at cost 10 exceeds 10ms CPU on Workers Free Tier.
- **Decision**: Use native Web Crypto `PBKDF2-HMAC-SHA256` with `100,000` iterations, 16-byte cryptographic random salt (`crypto.getRandomValues`), and constant-time comparison (`crypto.subtle.timingSafeEqual`).
- **Trade-off**: OWASP recommends 600,000 iterations for PBKDF2-SHA256, which exceeds Cloudflare Workers' runtime cap of 100,000 iterations (`NotSupportedError` above 100,000). Using native BoringSSL PBKDF2 at 100,000 iterations provides strong salted key stretching within ~1-3ms CPU while remaining 100% compatible with Cloudflare Workers Free Tier. Moving to Workers Paid + Argon2 WASM or external auth is documented as the upgrade path.

## ADR-004: JWT Authentication in HTTP-Only Cookies + CSRF Origin Guard
- **Context**: Browser sessions should not store long-lived JWTs in `localStorage`.
- **Decision**: Sign HS256 JWTs using `jose` stored in an `HttpOnly`, `SameSite=Lax`, `Secure` (over HTTPS) cookie (`eventra_session`). Support `Authorization: Bearer <token>` optionally for API/automated CLI tests while keeping cookie auth primary for browsers. Enforce `Origin` / `Referer` validation and `X-Requested-With: Eventra` header check on cookie-authenticated state-changing requests.
- **Honest Logout Semantics**: Because JWTs are stateless without a server-side session revocation table, `/api/auth/logout` clears the cookie on the client; existing tokens remain cryptographically valid until their `exp` claim (24 hours) unless rotated/revoked in a future token-blocklist enhancement.

## ADR-005: Event Deletion Policy & Historical Integrity
- **Context**: The assessment does not specify whether events with existing bookings can be deleted.
- **Decision**: Reject deletion (`409 EVENT_HAS_CONFIRMED_BOOKINGS`) if any `CONFIRMED` bookings exist for the event. If only `CANCELLED` bookings exist (or zero bookings), perform a soft-delete (`deleted_at = now_utc`) so historical booking records and references remain intact, while freeing or preserving `event_code` uniqueness explicitly across non-deleted and deleted records as documented.
- **Note on Event Code Uniqueness**: Keep `UNIQUE` constraint on `events.event_code` across all rows so historical codes cannot collide with new events, matching "No two events may share an event code."

## ADR-006: Bundled Event Imagery
- **Context**: R2 requires checking account entitlements/paid subscription rules (`r2_paid`), and remote image URLs can flake in Playwright/evaluators.
- **Decision**: Bundle curated, locally served SVG/WebP/PNG category & event artwork under `apps/web/public/images/events/` with graceful React fallback handling (`onError`). Optional external `imageUrl` (HTTPS validated) is still supported on event creation/editing.
