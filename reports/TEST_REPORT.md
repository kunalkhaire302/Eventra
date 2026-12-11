# Eventra — Automated Test & Verification Report

- **Execution Date:** 2026-12-11 (**Eventra 3.0 — Velvet Noir** Released & Verified on Live Cloudflare Staging + Production)
- **Environment:** Windows (`Node.js v24.18.0`, `npm v11.16.0`), Cloudflare Workers Vitest runtime (`@cloudflare/vitest-plugin` + `workerd` + local D1 SQLite), `wrangler 4.173.0`, Playwright Chrome (`channel: "chrome"` local; Chromium in CI), Headless Chrome Lighthouse CLI
- **Live Staging URL (Eventra 3.0):** `https://eventra-staging.kunalkhaire302.workers.dev` (Version `bc8881b0-52d0-4f1c-92ab-7a34bbea3dde`, rollback `7c4ece7e-bfd0-4aed-9527-4379152aa39f`)
- **Live Production URL (Eventra 3.0):** `https://eventra.kunalkhaire302.workers.dev` (Version `c025c39b-a743-4957-aa2c-5ff3ff7d18e8`, rollback `9f32c498-0df4-49d9-ab1b-e1aeb9483780`)

---

## 1. Executive Summary

| Suite | Target | Executed | Passed | Failed | Skipped | Coverage / Notes |
|---|---|---|---|---|---|---|
| **Backend (API + D1 Workers)** | `npm --workspace @eventra/api run test:coverage` | 36 | 36 | 0 | 0 | **96.06% Lines**, 95.66% Stmts, 81.31% Branches, 100% Functions (`reports/backend/index.html`) |
| **Frontend (React + RTL — Eventra 3.0)** | `npm --workspace @eventra/web run test:coverage` | 33 | 33 | 0 | 0 | **81.70% Lines**, 81.04% Stmts, 78.84% Branches, 72.79% Functions (`reports/frontend/index.html`) |
| **End-to-End Browser (Eventra 3.0 Live Staging)** | `E2E_BASE_URL=https://eventra-staging.kunalkhaire302.workers.dev CAPTURE_SCREENSHOTS=true node scripts/run-e2e.mjs` | 3 | 3 | 0 | 0 | Customer, Admin, Security, URL-synced Search/Filters, Signature Ticket Pass, `/profile`, 16 screenshots (`docs/screenshots/v3/`), 9 viewports (`320px`–`1920px`), `LCP = 1780ms`, `CLS = 0.0001` (`1.1m`) |
| **Live Staging WebP Assets & Lighthouse Audit** | `verify_staging_assets.mjs` & headless Chrome Lighthouse CLI | 47 assets + 3 presets | Passed | 0 | 0 | `47/47` WebP HTTP `200` (`2,858,154` bytes); Desktop `/events` Perf **`90`**, A11y **`100`**, BP **`100`** (`LCP 0.9s`, `TBT 10ms`, `CLS 0.001`); Mobile `/login` Perf **`88`**, A11y **`100`**, BP `96` (`LCP 1.1s`, `CLS 0`); Mobile `/events` Perf `73` (on throttled host `benchmarkIndex 781.5`), A11y **`100`**, BP **`100`** (`LCP 2.8s`, `CLS 0.002`, `TBT` cut `5,140→720ms`; INP **`≤ 32ms`**) |
| **Parallel HTTP Concurrency (Remote Staging v3)** | `BASE_URL=https://eventra-staging.kunalkhaire302.workers.dev node scripts/verify-staging-concurrency.mjs` | 7 scenarios | 7 | 0 | 0 | Verified over live HTTPS against remote `eventra-staging-db` (`15` events, `invariant_violations = 0`) |
| **Non-Destructive Production Smoke & Assets (Eventra 3.0)** | `https://eventra.kunalkhaire302.workers.dev` (`c025c39b-a743-4957-aa2c-5ff3ff7d18e8`) | 16 API + 47 WebP | 63 | 0 | 0 | Health, Ready, OpenAPI, SPA, `HttpOnly`/`Secure`/`SameSite=Lax`, `no-store`, RBAC/CSRF `403`, `47/47` WebP (`2,858,154` bytes), `event_count = 7`, `invariant_violations = 0` |
| **Static Checks & Build** | `npm run lint`, `npm run typecheck`, `npm run build` | Workspace-wide | Passed | 0 | 0 | Strict TypeScript, ESLint (`0` errors/warnings), 83 static assets (`47` WebP files; `527.88 KiB` Worker upload gzip) |

---

## 2. Backend Test Suite Details (`apps/api`)

Command: `npm --workspace @eventra/api run test:coverage`

- **Test Files:** 9 passed (9 total)
- **Tests:** 36 passed (36 total)
- **Duration:** `18.79s`

### Breakdown by Module & Layer

1. **Unit Tests (`apps/api/tests/unit/`)**:
   - `health.test.ts` (3 tests): `/api/health`, `/api/ready` D1 probe, unknown `/api/*` JSON 404 handling.
   - `auth-crypto.test.ts` (3 tests): Web Crypto `PBKDF2-HMAC-SHA256` (`100,000` iterations, 16-byte random salt), invalid hash rejection, HS256 `jose` JWT signing & expiration handling.
   - `sqlite-errors.test.ts` (3 tests): Mapping SQLite `CHECK`, `UNIQUE`, and trigger `ABORT` messages to typed HTTP `AppError` responses.
2. **Integration Tests (`apps/api/tests/integration/`)**:
   - `auth.test.ts`: Registration with email normalization, duplicate email rejection (`409`), weak password rejection (`400`), role mass-assignment prevention (always `USER`), login verification, `HttpOnly` cookie session restoration (`/api/auth/me`), logout, CSRF header & `Origin` protection, and D1-backed authentication rate limiting (`429`).
   - `events-admin.test.ts`: Admin event creation (`201`), ordinary `USER` rejection (`403`), unique uppercase normalized `eventCode` enforcement (`409`), event updates (including preserving existing booking prices and rejecting past reschedules with confirmed bookings), safe soft-deletion policy (`409` when confirmed bookings exist; allowed otherwise), and atomic `/add-seats`.
   - `events-discovery.test.ts`: Upcoming-only non-deleted filtering on `/api/events`, case-insensitive server-side search (`q`, `name`, `venue`, `category`, date range, INR price range, `availableOnly`, `sort`, pagination), inverted range rejection (`400`).
   - `bookings.test.ts`: Transactional booking (`201`), exact remaining inventory booking, insufficient inventory / sold-out / past-event / boundary `startsAt <= now` rejections, non-positive/fractional quantity rejection, historical price snapshot preservation after admin price update, personal booking history (`/api/bookings/me`), owner-only cancellation (`/api/bookings/:id/cancel`), duplicate cancellation prevention (`409`), non-owner & admin-on-other-user cancellation rejection (`403`), post-start cancellation rejection (`409`), and retained cancelled booking records.
   - `security-and-edge-cases.test.ts`: OpenAPI `/api/openapi.json` validation, malformed JSON handling, HTTPS `Secure` cookie attribute, SQLite trigger invariant enforcement against direct mutations.
3. **Database Concurrency Tests (`apps/api/tests/concurrency/bookings-concurrency.test.ts`, 4 tests)**:
   - Last-seat competition (20 parallel bookings for 1 seat -> `1` winner, `19` conflicts, `0` remaining).
   - Multi-ticket competition (5 seats, two simultaneous 4-ticket requests -> `1` winner, `1` remaining).
   - Duplicate concurrent cancellations -> seats restored exactly once.
   - Mixed operation overlap -> `totalSeats = availableSeats + sum(CONFIRMED tickets)` holds after every run.

### Backend Coverage Breakdown (`v8`)

| Area | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| **All API Files** | **95.66%** | **81.31%** | **100%** | **96.06%** |
| `src/errors/` | 100% | 78.57% | 100% | 100% |
| `src/middleware/` | 91.11% | 73.41% | 100% | 92.18% |
| `src/modules/auth/` | 98.52% | 88.23% | 100% | 100% |
| `src/modules/bookings/` | 94.93% | 84.37% | 100% | 94.93% |
| `src/modules/events/` | 98.01% | 82.97% | 100% | 98.00% |
| `src/utils/` | 91.66% | 84.21% | 100% | 91.48% |

---

## 3. Frontend Test Suite Details (`apps/web`)

Command: `npm --workspace @eventra/web run test:coverage`

- **Test Files:** 12 passed (12 total)
- **Tests:** 33 passed (33 total)
- **Coverage:** **81.70% Lines**, 81.04% Statements, 78.84% Branches, 72.79% Functions (`reports/frontend/index.html`)

### Test Files Executed
- `src/tests/eventImages.test.ts` (4 tests — responsive WebP variant generation & 3-tier loop-free fallback chain)
- `src/tests/EventCard.test.tsx` (2 tests)
- `src/tests/AuthForms.test.tsx` (3 tests — includes safe LoginPage customer demo fill test)
- `src/tests/BookingAndCancel.test.tsx` (2 tests)
- `src/tests/AdminDialogs.test.tsx` (1 test)
- `src/tests/EventsAndBookingsPages.test.tsx` (2 tests)
- `src/tests/AdminAndNavigation.test.tsx` (3 tests)
- `src/tests/RemainingPages.test.tsx` (3 tests)
- `src/tests/AdditionalCoverage.test.tsx` (3 tests)
- `src/tests/AuditRegressions.test.tsx` (2 tests — `UX-001`..`UX-005` accessibility, loop-free image error fallback, and Back/Forward URL search sync)
- `src/tests/AccessibilityAndInteractions.test.tsx` (5 tests — printable `TicketPass`, `Pagination`, `PasswordInput` toggle, sold-out/error recovery)
- `src/tests/VelvetNoirV3.test.tsx` (3 tests — Eventra 3.0 editorial folio hierarchy, `CuratedCollections` mosaic links, Velvet Noir semantic status classes, Eventra Studio `fullWidth` filter wrapping, and Experience Builder live preview)

---

## 4. End-to-End Browser Verification (`e2e/eventra.spec.ts`)

Verified for **Eventra 3.0 — Velvet Noir** directly against live remote Cloudflare Staging (`https://eventra-staging.kunalkhaire302.workers.dev`, Version `bc8881b0-52d0-4f1c-92ab-7a34bbea3dde`, `3/3` in `1.1m`, `docs/screenshots/` and `docs/screenshots/v3/`):

- **Browser Engine:** Google Chrome (`channel: "chrome"`; configured to use Playwright Chromium automatically in Linux CI)
- **Console / Page Errors:** `0` unexpected `console.error` or `pageerror` events
- **Responsive Breakpoints Checked:** `320px`, `375px`, `390px`, `430px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px` (zero horizontal overflow; `tableOverflow === false` at `1280px`)
- **Accessibility, Performance & Asset Integrity Verified:** `"Skip to main content"` Tab focus (`#main-content`), Escape-key dialog dismissal, browser Back/Forward filter persistence, ARIA alert/dialog/tab roles, zero broken `<img>` assets (`naturalWidth > 0`), and Chromium `/events` metrics (`domContentLoaded = 504ms`, `load = 510ms`, `FCP = 1740ms`, `LCP = 1780ms`, `CLS = 0.0001`, `reports/browser-metrics.json`).

### Verified Scenarios
1. **Customer End-to-End Flow:** Registration -> event discovery & skip link -> Web Vitals check -> logout/login -> Back/Forward category & INR price filtering -> event details -> ticket quantity stepper (`2` tickets) -> transactional booking confirmation & booking reference display -> My Bookings inspection -> Printable Digital Pass (`/bookings/:id`) -> Account Profile (`/profile`) -> Escape-key dismissal & confirmation of cancellation dialog -> seat restoration & browser reload persistence -> 320px–1920px responsive check.
2. **Administrator End-to-End Flow:** Admin login -> dashboard metrics & real inventory bars -> event management table (`1280px` full column & action fit) -> create new event -> verify visibility in customer discovery -> edit event details -> atomic seat inventory addition -> duplicate event code rejection -> deletion block on event with confirmed bookings -> deletion of clean event.
3. **Security End-to-End Flow:** Customer login -> direct navigation to `/admin` denied -> direct `POST /api/events` rejected (`403`) -> cross-user booking cancellation attempt rejected (`403`) without altering seat inventory.

---

## 5. Parallel HTTP Concurrency Verification (`scripts/verify-staging-concurrency.mjs`)

### Remote Staging Results (`https://eventra-staging.kunalkhaire302.workers.dev`, executed `2026-12-10T17:32:31Z`)

| Scenario | Attempts / Operations | Remote Outcome | Final D1 State (`invariant_diff`) |
|---|---|---|---|
| Last-seat competition | 20 parallel `POST /book` (1 ticket) | `1` HTTP 201, `19` HTTP 409 | `availableSeats=0` (`0`) |
| Multi-ticket competition | 2 parallel `POST /book` (4 tickets on 5 seats) | `1` HTTP 201, `1` HTTP 409 | `availableSeats=1` (`0`) |
| Duplicate concurrent cancel | 5 parallel `POST /cancel` (3 tickets) | `1` HTTP 200, `4` HTTP 409 | `availableSeats=10` restored (`0`) |
| Overlapping book + add-seats + price update | Concurrent `POST /book` (2) + `POST /add-seats` (5) + `PUT` price | Booking kept snapshot `100000`; event updated to `125000` | `total=15, available=13` (`0`) |
| Booking vs soft-delete race | Concurrent `POST /book` (1) + `DELETE` | `POST /book` won (`201`), `DELETE` blocked by trigger (`409`) | `total=5, available=4, confirmed=1` (`0`) |
| Concurrent duplicate event code | 2 parallel `POST /events` differing only in case | `1` HTTP 201, `1` HTTP 409 | Single row created (`0`) |
| Concurrent duplicate email | 2 parallel `POST /auth/register` differing only in case | `1` HTTP 201, `1` HTTP 409 | Single user row created |

*(Note: All 7 scenarios also passed `7/7` against local `wrangler dev` at `http://127.0.0.1:8791`.)*

---

## 6. Remote Production Verification & Observability

- **Production Database (`eventra-production-db`, `df624e8b-68ec-485b-9d6b-6ceec729b5dd`):**
  - Migrations `0001`–`0005` applied cleanly via Wrangler.
  - Seeded with 7 demo events (`6` upcoming, `1` past, `1` sold-out, `1` limited seats), 5 bookings, 1 demo customer (`alex@eventra.local`), and an isolated production admin account with non-public generated credentials.
  - Invariant query confirmed `invariant_diff = 0` across all 7 events.
- **Production Smoke & Security Probes (`https://eventra.kunalkhaire302.workers.dev`):**
  - `/api/health` (`200`), `/api/ready` (`200`), `/api/openapi.json` (`200`), unknown `/api/does-not-exist` (`404` JSON), `/login` & `/admin` (`200 text/html`), unauthenticated protected routes (`401 UNAUTHORIZED`).
  - Customer cookie login sets `HttpOnly; SameSite=Lax; Secure`; `/api/auth/me`, `/api/events`, and `/api/bookings/me` return `Cache-Control: no-store, no-cache, must-revalidate, private`.
  - Customer request to `/api/admin/events` rejected (`403 FORBIDDEN`); cookie mutation missing `X-Requested-With: Eventra` rejected (`403 CSRF_VALIDATION_FAILED`).
- **Cloudflare Workers Observability Logs:**
  - Telemetry query over `eventra` and `eventra-staging` recorded **`0` HTTP 500 responses**, **`0` error-level log events**, and **`0` unhandled exceptions** (only normal client-aborted fetches during rapid E2E route transitions).

---

## 7. Known Runtime Trade-Offs & Limitations

- Cloudflare Workers enforces a hard limit of `100,000` PBKDF2 iterations in `crypto.subtle.deriveBits` (`NotSupportedError` above 100k) alongside Free Plan 10ms CPU limits (`docs/DECISIONS.md` ADR-003).
- Stateless JWT logout clears the HTTP-only cookie; without a server-side token revocation blocklist, an extracted JWT remains cryptographically valid until its 24h `exp` (`docs/DECISIONS.md` ADR-004).
- Local Windows Playwright runs default to `channel: "chrome"` (`msedge` crashes in sandboxed environments), while `CI=true` selects Playwright's bundled Chromium.
