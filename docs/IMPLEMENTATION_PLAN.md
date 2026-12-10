# Eventra — Implementation Plan

## Phase 1: Infrastructure & Repository Foundation
1. Provision Cloudflare D1 databases (`eventra-staging-db`, `eventra-production-db`) via connected Cloudflare plugin.
2. Initialize fresh Git repository (`main`) with `.gitignore`, `.dev.vars.example`, root npm workspaces (`packages/shared`, `apps/api`, `apps/web`, `e2e`), `wrangler.jsonc`, ESLint, Prettier, and TypeScript strict configs.
3. Establish baseline documentation (`REQUIREMENTS.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `DESIGN_SYSTEM.md`, `TESTING.md`, `DEPLOYMENT.md`, `DECISIONS.md`).

## Phase 2: Cloudflare Workers + D1 Test Harness & Migrations
1. Configure `@cloudflare/vitest-plugin` with isolated local D1 bindings and `applyD1Migrations` setup.
2. Author canonical SQL migrations in `apps/api/migrations/`:
   - `0001_create_users.sql`
   - `0002_create_events.sql`
   - `0003_create_bookings.sql`
   - `0004_booking_integrity_triggers.sql`
   - `0005_rate_limits_and_indexes.sql`
3. Define matching Drizzle ORM schema in `apps/api/src/db/schema.ts`.

## Phase 3: Backend TDD Cycles (Red -> Green -> Refactor)
1. **Auth & RBAC**: Registration, email normalization, PBKDF2-SHA256 Web Crypto hashing, Login, `jose` HS256 HTTP-only cookie JWT, `/api/auth/me`, `/api/auth/logout`, CSRF/Origin checks, D1-backed rate limiting, `requireAuth` & `requireAdmin` middleware.
2. **Events & Search**: Admin event CRUD, normalized unique `event_code`, soft-delete guard when confirmed bookings exist, atomic `add-seats`, server-side `/api/events` & `/api/events/search` with pagination and deterministic sorting.
3. **Bookings & Cancellation**: Atomic D1 `INSERT ... SELECT` / SQL triggers enforcing future start time, non-deleted state, positive integer tickets, available seat sufficiency, price snapshot capture (`unit_price_minor`, `total_price_minor`), and atomic conditional `CONFIRMED -> CANCELLED` transitions restoring seats exactly once.
4. **Concurrency Verification**: Multi-connection / parallel Worker request tests against local D1 and remote staging D1 (`last-seat competition`, `multi-ticket competition`, `duplicate cancellation`, `booking vs add-seats`, `booking vs delete`, `booking vs price update`, `duplicate event code`, `duplicate email`).

## Phase 4: Frontend Implementation (Eventra Design System)
1. Configure Tailwind CSS with Manrope + Inter typography and the Eventra palette (`#F7F7F2` background, `#FFFFFF` surface, `#22634D` primary, `#14251F` foreground).
2. Implement accessible Radix UI primitives (`Dialog`, `Select`, `DropdownMenu`, `Toast`).
3. Build Customer Portal (`/login`, `/register`, `/events`, `/events/:id`, `/bookings`, `/bookings/:id`, `/profile`) and Admin Portal (`/admin`, `/admin/events`, `/admin/events/new`, `/admin/events/:id/edit`).
4. Integrate TanStack Query with structured query keys and synchronized cache invalidation.
5. Add React Testing Library unit/integration tests.

## Phase 5: Staging Deployment, Verification, & E2E
1. Apply D1 migrations and demo seed to `eventra-staging-db`.
2. Deploy `eventra-staging` Worker with Workers Static Assets.
3. Run parallel HTTP concurrency tests against live staging.
4. Run Playwright E2E suite (customer flow, admin flow, security flow, responsive viewports 320px–1920px) and capture screenshots in `docs/screenshots/`.
5. Perform security, database, visual, and accessibility audits; fix any discovered defects with TDD.

## Phase 6: Production Deployment & Final Submission Package
1. Apply approved migrations and non-destructive demo seed to `eventra-production-db`.
2. Deploy `eventra` production Worker, configure secrets (`JWT_SECRET`, etc.), and run read-only / safe production smoke tests.
3. Generate `reports/TEST_REPORT.md` and coverage artifacts, complete `README.md` (with `## My AI Usage` and Mermaid diagrams), verify Git history and clean install, and report remaining manual actions (AI chat export, personal reflections, GitHub push / git bundle).
