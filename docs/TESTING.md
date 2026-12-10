# Eventra — Testing & Quality Strategy

## Test Pyramid
1. **Backend Unit Tests (`apps/api/tests/unit`)**: Zod schemas, monetary integer math, error mapping, UTC date boundary helpers, Web Crypto PBKDF2 hashing & `jose` JWT signing.
2. **Backend Integration Tests (`apps/api/tests/integration`)**: Executed inside the **Cloudflare Workers runtime (`workerd`)** via `@cloudflare/vitest-plugin` against real local D1 SQLite storage with canonical SQL migrations applied.
3. **Backend Concurrency & Trigger Tests (`apps/api/tests/concurrency`)**: Parallel `Promise.all` Worker requests against D1 verifying atomic triggers, constraint enforcement, and inventory invariants (`totalSeats = availableSeats + sum(CONFIRMED tickets)`).
4. **Remote Staging Concurrency Verification (`scripts/verify-staging-concurrency.mjs`)**: Real parallel HTTP requests sent over the internet against the deployed `eventra-staging` Worker & remote `eventra-staging-db`.
5. **Frontend Component & Integration Tests (`apps/web/src/tests`)**: Vitest + React Testing Library verifying forms, validation, booking stepper, cancellation dialog, and role guards.
6. **End-to-End Browser Tests (`e2e/`)**: Playwright running against the live local/staging Worker verifying Customer, Admin, and Security workflows across viewports (`320px` to `1920px`).

## TDD Process
Every backend capability follows genuine Red-Green-Refactor cycles committed to Git with AI co-authorship trailers.
