# Eventra — Enterprise Event Ticket Booking System

> *Discover experiences. Book with confidence.*

Eventra is a full-stack Event Ticket Booking System built for the **Incubyte Software Engineering TDD Assessment** (`TDD Kata: Event Ticket Booking System`). It pairs a TypeScript React single-page application with an Express.js modular monolith running on **Cloudflare Workers** (`httpServerHandler` from `cloudflare:node`) and backed by **Cloudflare D1** (SQLite relational database) with database-enforced atomic booking, inventory invariants, and owner-only cancellation.

---

## Live Deployments

| Environment | URL | Status | Purpose |
|---|---|---|---|
| **Production** | https://eventra.kunalkhaire302.workers.dev | Live & Verified | Public single-origin SPA + API + `eventra-production-db` |
| **Staging** | https://eventra-staging.kunalkhaire302.workers.dev | Live & Verified | Isolated evaluator staging + admin demo + concurrency verification |

### Evaluator Login Instructions
- **Customer Evaluation (Production & Staging)**: Sign in at `/login` with `alex@eventra.local` / `UserPass123!`, or register a new customer account at `/register`.
- **Administrator Evaluation (Staging Only)**: Sign in on staging (`https://eventra-staging.kunalkhaire302.workers.dev/login`) with `admin@eventra.local` / `AdminPass123!` to access `/admin`, create/edit/delete events, and add seat inventory. *(Production administrator credentials are never published; staging is the dedicated isolated environment for admin evaluation.)*

---

## 1. Problem Statement

Ticket booking platforms face critical correctness and security invariants under concurrent load:
- Multiple users competing for the last remaining seats must never overbook (`availableSeats >= 0` and `totalSeats = availableSeats + sum(CONFIRMED booking tickets)`).
- Ticket prices paid in historical bookings must never mutate if an administrator updates an event's ticket price later.
- Bookings cannot occur for deleted or already-started events, and cancellations must be restricted strictly to the booking owner prior to event start, restoring exact inventory at most once.
- Administrative capabilities (creating, editing, soft-deleting events, and adding capacity) must be enforced server-side with role-based access control.

---

### Eventra 3.0 — *Velvet Noir* (`v3.0.0` Live on Staging & Production)

- **Design Identity**: *Eventra — Beyond the Ticket* (Warm Ivory `#F6F1EA`, Velvet Black `#151218`, Deep Bordeaux `#512B40`, Champagne Gold `#D7B98E`, Smoked Plum `#35232E`) paired with `Bodoni Moda` editorial display, `Manrope` structural titles, and `Inter` functional UI (`tabular-nums`).
- **Editorial Experience Marketplace**: Full-bleed dark editorial opening that auto-condenses to compact search once filters activate, single-row finder, asymmetric 7-category mosaic (`CuratedCollections`), and 3-tier `UpcomingExperiences` (`Featured Next` lead + Feature Pair + `Chronological Programme` ledger).
- **Digital Vault & Signature Passes**: Perforated Velvet Black + Smoked Plum + Champagne Gold digital passes (`TicketPass`) with eager visible-viewport loading and monochrome `@media print` ticket rendering.
- **Eventra Studio (`/admin`)**: Velvet Black `w-60` sidebar atelier with hairline Telemetry Strip, Bordeaux/Velvet/Mauve utilization bars, unclipped `1280px` management table, and a 50/50 split-pane **Experience Builder** with live customer preview.

---

## 2. Product Screenshots

*(Eventra 3.0 Velvet Noir captures from verified Playwright runs live under [docs/screenshots/](docs/screenshots/) and [docs/screenshots/v3/](docs/screenshots/v3/); earlier Eventra 1.0 and 2.0 archives are preserved in [docs/screenshots/before/](docs/screenshots/before/) and [docs/screenshots/v2/](docs/screenshots/v2/). All photographic licenses are documented in [docs/IMAGE_CREDITS.md](docs/IMAGE_CREDITS.md).)*

| Event Discovery (`Beyond the Ticket`) | Event Details & Reservation |
|---|---|
| ![Event Discovery](docs/screenshots/03-event-discovery.png) | ![Event Details](docs/screenshots/05-event-details.png) |

| Signature Digital Pass & Vault | Eventra Studio Overview |
|---|---|
| ![My Bookings](docs/screenshots/08-my-bookings.png) | ![Admin Overview](docs/screenshots/10-admin-overview.png) |

| Admin Table & Controls | Mobile Experience (`390px`) |
|---|---|
| ![Admin Event Management](docs/screenshots/11-admin-events-table.png) | ![Mobile Booking](docs/screenshots/16-mobile-booking.png) |

All 16 captured Eventra 2.0 UI workflow screenshots live under [docs/screenshots/](docs/screenshots/) (with before/after archives) and all photographic licenses/credits are documented in [docs/IMAGE_CREDITS.md](docs/IMAGE_CREDITS.md).

---

## 3. Implemented Features

### Customer Portal
- **The Entrance (`/login`, `/register`)**: Asymmetric 55/45 Velvet Black editorial stage (`AuthShell`) paired with an open Warm Ivory authentication flow, real concert photography, `USER` registration (public role escalation blocked), login, `GET /api/auth/me` session restoration, and cookie logout.
- **The Experience Edit (`/events`)**: Auto-condensing full-bleed editorial opening, single-row finder, asymmetric 7-category mosaic (`CuratedCollections`), 3-tier curated programme (`UpcomingExperiences` + `EventCard`), `320w`/`800w`/`1600w` responsive WebP photography with 3-tier loop-free fallback, debounced URL-synced Back/Forward search, dismissible active filter chips, date/INR price validation, and pagination (`/api/events/search`).
- **The Experience Story (`/events/:id`)**: Breadcrumbs, Velvet Black full-bleed cover hero, narrative details, inventory progress bar, bounded sticky Deep Bordeaux reservation rail (`lg:max-h-[calc(100dvh-7rem)]`), quantity stepper, dynamic INR total calculation, duplicate-submission locking, real server-generated booking references, and instant inventory refresh.
- **The Vault & Signature Passes (`/bookings`, `/bookings/:id`)**: Perforated Velvet Black + Smoked Plum + Champagne Gold digital passes (`TicketPass`) with `@media print` ticket styling, upcoming/past/cancelled tabs, preserved historical pricing snapshots, and owner-only cancellation dialog restoring seats atomically before event start.
- **The Personal Space (`/profile`)**: Displays authenticated identity metadata and granted RBAC permissions.

### Administrator Portal (*Eventra Studio*)
- **Studio Operations (`/admin`)**: Role-specific Velvet Black `w-60` sidebar shell, hairline Telemetry Strip (`KPI` counts), horizontal seat-occupancy utilization bars, category distribution bars, and low-inventory alerts.
- **Programme Inventory (`/admin/events`)**: Searchable, category-filterable management table with inline single-line filters (`fullWidth={false}`), compact event thumbnails, unclipped `1280px` actions, mobile card list, and unified empty/error recovery states.
- **Experience Builder (`/admin/events/new`, `/admin/events/:id/edit`)**: Split-pane creation and editing form paired with a dark-surface Velvet Black live customer preview, `beforeunload` unsaved-change protection, unique uppercase-normalized `eventCode`, integer INR paise pricing, future start validation, and historical booking price preservation.
- **Atomic Seat Additions & Safe Deletion**: Dedicated `AddSeatsDialog` (live capacity preview) and `DeleteEventDialog` (blocks deletion when confirmed bookings exist; otherwise soft-deletes while preserving cancelled history).

---

## 4. Technology Stack

- **Frontend**: React 19, TypeScript (strict), Vite, Tailwind CSS v4, React Router, TanStack Query, React Hook Form + Zod, Lucide React, Radix UI primitives, self-hosted `@fontsource/bodoni-moda`, `@fontsource/manrope`, and `@fontsource/inter` (Latin subsets)
- **Backend**: Node.js LTS compatibility on Cloudflare Workers (`httpServerHandler` from `cloudflare:node`), Express.js, TypeScript, Zod request validation, `jose` HS256 JWT HTTP-only cookies, Web Crypto `PBKDF2-HMAC-SHA256` (`100,000` iterations + `timingSafeEqual`), structured JSON request logging, OpenAPI 3.1 JSON (`/api/openapi.json`)
- **Database**: Cloudflare D1 (SQLite engine), Drizzle ORM schema + parameterized D1 SQL, SQLite `CHECK` constraints, `UNIQUE` constraints, and SQL triggers (`0001`–`0005`)
- **Testing & Tooling**: Vitest + `@cloudflare/vitest-plugin` (`workerd` + local D1), React Testing Library, Playwright, ESLint, Prettier, Wrangler CLI, GitHub Actions

---

## 5. Architecture Overview

Eventra deploys as a **single-origin modular monolith**: Cloudflare Workers serves `/api/*` first (`run_worker_first: ["/api/*"]`) via Express, and falls back to Workers Static Assets (`not_found_handling: "single-page-application"`) for the React SPA.

```mermaid
flowchart LR
    User["Customer / Admin Browser"] -->|"HTTPS Single Origin"| Edge["Cloudflare Worker Edge"]
    Edge -->|"/api/* (run_worker_first)"| Adapter["httpServerHandler (cloudflare:node)"]
    Edge -->|"Static / SPA Fallback"| Assets["Workers Static Assets (React SPA)"]
    Adapter --> Express["Express.js Modular Monolith"]
    Express --> AuthMW["Auth & RBAC Middleware (jose JWT + Origin/CSRF)"]
    Express --> Modules["Domain Modules (auth, events, bookings, health)"]
    Modules --> D1[("Cloudflare D1 SQLite")]
```

### Authentication Sequence

```mermaid
sequenceDiagram
    autonumber
    participant Browser
    participant API as Express Worker
    participant D1 as Cloudflare D1

    Browser->>API: POST /api/auth/login { email, password }
    API->>D1: Increment D1 rate_limits counter (429 if > 10/min)
    API->>D1: SELECT user by lower(trim(email))
    API->>API: Verify PBKDF2-HMAC-SHA256 (100k, timingSafeEqual)
    API->>API: Sign HS256 JWT (jose, 24h exp)
    API-->>Browser: 200 OK + Set-Cookie eventra_session (HttpOnly, SameSite=Lax, Secure on HTTPS)
    Browser->>API: Subsequent mutations include Cookie + X-Requested-With: Eventra
```

For full architectural, UI/UX, and asset provenance specs, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/DATABASE.md](docs/DATABASE.md), [docs/API.md](docs/API.md), [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md), [docs/IMAGE_CREDITS.md](docs/IMAGE_CREDITS.md), [docs/UI_UX_AUDIT.md](docs/UI_UX_AUDIT.md), [docs/UI_UX_DECISIONS.md](docs/UI_UX_DECISIONS.md), [docs/UI_UX_QA_REPORT.md](docs/UI_UX_QA_REPORT.md), [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md), and [docs/DECISIONS.md](docs/DECISIONS.md).

---

## 6. Repository Structure

```text
eventra/
├── apps/
│   ├── api/
│   │   ├── migrations/              # Canonical D1 SQL migrations & integrity triggers (0001-0005)
│   │   ├── src/
│   │   │   ├── db/                  # Drizzle D1 schema
│   │   │   ├── errors/              # AppError & SQLite constraint error mapper
│   │   │   ├── middleware/          # Auth, RBAC, CSRF/Origin, D1 rate limit, logging, security headers
│   │   │   ├── modules/             # auth, events, bookings controllers/services/repositories
│   │   │   ├── utils/               # PBKDF2/JWT crypto, OpenAPI 3.1 generator
│   │   │   ├── app.ts               # Express application factory
│   │   │   └── worker.ts            # Cloudflare Workers entrypoint (httpServerHandler)
│   │   └── tests/                   # unit/, integration/, concurrency/ running inside workerd + D1
│   └── web/
│       ├── public/images/events/    # Local curated SVG event category artwork
│       └── src/                     # React SPA pages, features, UI primitives, RTL tests
├── packages/
│   └── shared/                      # Shared Zod schemas, error codes, currency helpers, TypeScript types
├── e2e/                             # Playwright browser test suite
├── scripts/                         # Wrangler wrapper, D1 seed SQL generator, E2E & concurrency runners
├── docs/                            # Requirements, architecture, API, DB, design system, ADRs, screenshots/
├── prompts/                         # AI conversation history export directory
├── reports/                         # Coverage & Playwright reports + TEST_REPORT.md
├── .github/workflows/ci.yml         # Automated CI verification workflow
├── wrangler.jsonc                   # Staging & production Worker/D1/Assets bindings
├── .dev.vars.example                # Local Worker secret template
└── package.json                     # Workspace scripts
```

---

## 7. Local Development & Clean-Checkout Setup

### Prerequisites
- Node.js `>= 22` (verified on `v24.18.0`) & npm (`v11.16.0`)
- Google Chrome or Chromium for Playwright E2E tests (no Docker or PostgreSQL needed)

### Environment Configuration
Copy the example environment file for local Wrangler runs:

```bash
cp .dev.vars.example .dev.vars
```

Edit `.dev.vars` to set a development `JWT_SECRET` (minimum 32 characters) and `APP_ORIGIN` (`http://localhost:5173` for `npm run dev`, or `http://127.0.0.1:8787` when running standalone `wrangler dev`). Never commit `.dev.vars` or real production secrets.

### Clean-Install, Migrations, Seed & Startup

```bash
# 1. Install dependencies (automatically generates worker-configuration.d.ts via postinstall)
npm install

# 2. Apply SQL migrations to local Cloudflare D1
npm run db:migrate:local

# 3. Seed idempotent demo accounts, events across all categories, and sample bookings
npm run db:seed:local

# 4. Start concurrent Vite frontend (http://localhost:5173) + Wrangler Worker API (http://localhost:8787)
npm run dev
```

### Local Demo Accounts (Development / Local Seed Only)

| Role | Email | Password |
|---|---|---|
| **Administrator** | `admin@eventra.local` | `AdminPass123!` |
| **Customer** | `alex@eventra.local` | `UserPass123!` |

*(You can also register fresh `USER` accounts anytime at `/register`. Seeded event start dates are generated relative to seed time so upcoming, limited-seat, sold-out, and past states remain active.)*

---

## 8. API Overview

Full OpenAPI 3.1 JSON is served dynamically at `GET /api/openapi.json` and documented in [docs/API.md](docs/API.md).

| Method | Endpoint | Access | Notes |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Always creates `USER`; enforces unique email |
| `POST` | `/api/auth/login` | Public | Returns HTTP-only JWT cookie; D1 rate limited |
| `POST` | `/api/auth/logout` | Public | Clears HTTP-only session cookie |
| `GET` | `/api/auth/me` | Authenticated | Restores active user profile |
| `GET` | `/api/events` | Authenticated | Upcoming non-deleted events (`startsAt > now`) |
| `GET` | `/api/events/search` | Authenticated | Server-side search (`q`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`, `availableOnly`, `sort`, `page`, `limit`) |
| `GET` | `/api/events/:id` | Authenticated | Single non-deleted event details |
| `POST` | `/api/events` | `ADMIN` | Creates event with uppercase normalized `eventCode` |
| `PUT` | `/api/events/:id` | `ADMIN` | Updates event; preserves historical booking prices |
| `DELETE` | `/api/events/:id` | `ADMIN` | Soft-deletes when 0 confirmed bookings exist (`409` otherwise) |
| `POST` | `/api/events/:id/add-seats` | `ADMIN` | Atomically increases `totalSeats` & `availableSeats` |
| `GET` | `/api/admin/events` | `ADMIN` | All non-deleted events + real D1 overview metrics |
| `POST` | `/api/events/:id/book` | Authenticated | Atomically books tickets and snapshots `unitPriceMinor` |
| `GET` | `/api/bookings/me` | Authenticated | Logged-in user's bookings ordered by `bookedAt DESC` |
| `GET` | `/api/bookings/:id` | Owner | Single booking details |
| `POST` | `/api/bookings/:id/cancel` | Owner | Cancels `CONFIRMED` booking before start & restores seats |
| `GET` | `/api/health` / `/api/ready` | Public | Worker liveness & D1 connectivity readiness |

---

## 9. Database Design & Consistency Strategy

Cloudflare D1 executes on SQLite without `SELECT ... FOR UPDATE` or interactive multi-round-trip `BEGIN`/`COMMIT` transactions. Eventra enforces inventory invariants directly inside the SQLite write transaction via `CHECK` constraints and triggers in [0004_booking_integrity_triggers.sql](apps/api/migrations/0004_booking_integrity_triggers.sql).

```mermaid
erDiagram
    USERS ||--o{ EVENTS : "creates (created_by)"
    USERS ||--o{ BOOKINGS : "places (user_id)"
    EVENTS ||--o{ BOOKINGS : "receives (event_id)"
    USERS {
        text id PK
        text email UK
        text role "USER | ADMIN"
    }
    EVENTS {
        text id PK
        text event_code UK
        integer ticket_price_minor "INR paise"
        integer total_seats
        integer available_seats
        text starts_at
        text deleted_at
    }
    BOOKINGS {
        text id PK
        text booking_reference UK
        text user_id FK
        text event_id FK
        integer tickets
        integer unit_price_minor
        integer total_price_minor
        text status "CONFIRMED | CANCELLED"
    }
```

### Atomic Booking & Cancellation Sequences

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant API as Express Worker
    participant D1 as Cloudflare D1
    Client->>API: POST /api/events/:id/book { tickets }
    API->>D1: INSERT INTO bookings SELECT ... FROM events WHERE id=? AND deleted_at IS NULL AND starts_at > ? AND available_seats >= ?
    Note over D1: BEFORE INSERT & AFTER INSERT triggers atomically check capacity/time and decrement available_seats
    API-->>Client: 201 Created (snapshot price) OR 409 Insufficient/SoldOut/Started
```

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant API as Express Worker
    participant D1 as Cloudflare D1
    Client->>API: POST /api/bookings/:id/cancel
    API->>D1: UPDATE bookings SET status='CANCELLED', cancelled_at=? WHERE id=? AND user_id=? AND status='CONFIRMED' AND EXISTS (SELECT 1 FROM events e WHERE e.id=bookings.event_id AND e.starts_at > ?)
    Note over D1: AFTER UPDATE OF status restores available_seats += OLD.tickets exactly once
    API-->>Client: 200 OK OR 403/404/409
```

**Guaranteed Invariant:** `total_seats = available_seats + SUM(tickets WHERE status = 'CONFIRMED')` with `0 <= available_seats <= total_seats`.

---

## 10. TDD Process & Test Execution

This repository was developed using Red-Green-Refactor cycles (see `git log --oneline`) with AI co-authorship trailers.

### Available Commands

```bash
npm run lint              # ESLint check across all workspaces
npm run format:check      # Prettier formatting check
npm run typecheck         # Generates cf:types + TypeScript strict check across shared, api, web
npm run test              # Backend + frontend Vitest suites
npm run test:unit         # Backend unit + frontend RTL tests
npm run test:integration  # Backend Workers/D1 integration suite
npm run test:concurrency  # Backend parallel D1 concurrency suite
npm run test:coverage     # Full coverage generation -> reports/backend & reports/frontend
npm run test:e2e          # End-to-end Playwright suite against local wrangler dev
npm run build             # Build SPA + dry-run Worker bundle
```

### Latest Verified Test Results (`2026-12-11` — Eventra 3.0 Velvet Noir Verified on Live Staging)
- **Backend (`@eventra/api`)**: **36 / 36 passed** across 9 test files (**96.06% lines**, 95.66% stmts, 81.31% branches, 100% functions) inside `workerd` + D1, including 4 parallel D1 concurrency tests.
- **Frontend (`@eventra/web` — Eventra 3.0)**: **32 / 32 passed** across 12 test files (**81.56% lines**, 80.91% stmts, 78.84% branches, 72.69% functions), including `VelvetNoirV3.test.tsx`, `AuditRegressions.test.tsx`, `eventImages.test.ts`, and `AccessibilityAndInteractions.test.tsx`.
- **Playwright E2E (`e2e/eventra.spec.ts` — Live Cloudflare Staging `bc8881b0`)**: **3 / 3 passed** (`1.1m`) against `https://eventra-staging.kunalkhaire302.workers.dev`, verifying Customer, Admin, Security, Back/Forward filter persistence, printable digital pass (`/bookings/:id`), `/profile`, skip-link navigation, `47/47` HTTP `200` WebP assets (`2,858,154` bytes served), all `9` viewports (`320px`–`1920px`) with `0` horizontal overflow, `0` broken images, `0` console errors, `FCP = 1,740ms`, `LCP = 1,780ms`, and `CLS = 0.0001` (`reports/browser-metrics.json`).
- **Live Staging Lighthouse & Performance (`bc8881b0`)**: Desktop `/events` scored **Performance `90`**, **Accessibility `100`**, **Best Practices `100`** (`FCP 0.7s`, `LCP 0.9s`, `TBT 10ms`, `CLS 0.001`); Mobile `/login` scored **Performance `88`**, **Accessibility `100`**, Best Practices `96` (`LCP 1.1s`, `CLS 0`); Mobile `/events` scored **Performance `73`** (on `benchmarkIndex 781.5` host), **Accessibility `100`**, **Best Practices `100`** (`TBT` cut 7x from `5,140ms` to `720ms`, `CLS 0.002`, Chrome INP `≤ 32ms`).
- **Remote Staging HTTP Concurrency (`scripts/verify-staging-concurrency.mjs`)**: **7 / 7 scenarios passed** over live HTTPS against `https://eventra-staging.kunalkhaire302.workers.dev` with `invariant_violations = 0` across all `15` staging events.
- **Production Smoke & Asset Integrity (`c025c39b`)**: Live Production (`https://eventra.kunalkhaire302.workers.dev`, Version `c025c39b-a743-4957-aa2c-5ff3ff7d18e8`) passed **16 / 16** non-destructive API & security probes, served **47 / 47** WebP assets (`2,858,154` bytes, HTTP `200`), and maintained **`invariant_violations = 0`** across all `7` production events in `eventra-production-db`.

Full details live in [reports/TEST_REPORT.md](reports/TEST_REPORT.md), [docs/TEST_REPORT.md](docs/TEST_REPORT.md), and [docs/UI_UX_QA_REPORT.md](docs/UI_UX_QA_REPORT.md).

---

## 11. Known Limitations & Trade-Offs

- **PBKDF2 Iteration Cap on Workers**: Cloudflare Workers' Web Crypto runtime caps `PBKDF2` at `100,000` iterations (`NotSupportedError` above 100k), whereas OWASP recommends 600k for PBKDF2-SHA256 (`docs/DECISIONS.md` ADR-003).
- **Stateless JWT Logout**: `/api/auth/logout` clears the HTTP-only cookie; without a server-side token blocklist table, an extracted JWT remains valid until its 24-hour `exp` (`docs/DECISIONS.md` ADR-004).
- **No Online Payment Collection**: Consistent with the Incubyte specification, bookings record INR prices without payment processing or monetary refunds on cancellation.

---

## My AI Usage

During the development of Eventra, I used AI tools as collaborative engineering assistants to support the planning, implementation, testing, debugging and deployment of the application.

### AI Tools Used

**ChatGPT**

- Analyzed the Incubyte assessment requirements.
- Assisted in defining the system architecture and technology stack.
- Helped establish the database design, API contracts and critical business rules.
- Provided guidance on professional UI/UX design.
- Assisted in identifying concurrency, security and data integrity risks.
- Helped prepare implementation prompts, testing strategies and submission checklists.

**Google Antigravity — Hydrogen Model**

- Assisted in implementing the React frontend and Express backend.
- Assisted in developing Cloudflare D1 database schemas and migrations.
- Supported the Red-Green-Refactor development workflow.
- Generated and executed automated tests.
- Assisted with debugging, refactoring and frontend-backend integration.
- Used the Cloudflare integration to configure and deploy the staging and production environments.
- Executed remote concurrency tests and browser-based end-to-end tests.
- Assisted in creating technical documentation and maintaining Git commits.

### Impact on Development

AI assistance accelerated the development workflow and helped identify important engineering considerations, particularly atomic inventory updates, concurrent ticket booking, duplicate cancellation prevention and database consistency.

One significant architectural decision was transitioning from PostgreSQL to Cloudflare D1 because of local infrastructure limitations. This required adapting the database transaction strategy to SQLite-compatible atomic operations while preserving the original business requirements.

The development process incorporated automated testing, real database verification, browser-based testing and remote deployment checks rather than relying solely on AI-generated implementation claims.

### Responsible AI Usage

AI assistance is acknowledged in the applicable Git commits through co-authorship trailers. Complete original AI conversation records are provided in the `prompts/` directory (see [prompts/README.md](prompts/README.md) for export instructions before final submission).

This project demonstrates how AI can support modern software engineering workflows while maintaining transparency, testability, security and accountability.

### Personal Reflection

Developing Eventra with AI assistance helped me appreciate the importance of software engineering practices beyond simply implementing functional features.

One of the most important aspects of this project was understanding the challenges associated with concurrent ticket booking, atomic database operations, inventory management and duplicate cancellation prevention. A booking system must maintain data consistency even when multiple users perform operations simultaneously.

The transition from PostgreSQL to Cloudflare D1 also highlighted the importance of adapting architectural decisions to infrastructure constraints without compromising core business requirements.

Using ChatGPT and Google Antigravity accelerated architectural planning, implementation, testing, debugging and deployment. The development workflow emphasized Test-Driven Development, automated regression testing, database integrity checks and remote concurrency verification.

My main takeaway from this project is that AI-generated code should not automatically be considered correct. Its reliability must be evaluated through meaningful tests, security checks, architectural reasoning and actual execution.

Going forward, I intend to continue using AI as an engineering assistant while strengthening my own ability to understand, evaluate, maintain and improve the systems developed with its assistance.
