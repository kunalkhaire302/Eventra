# Eventra — System Architecture

## Overview

Eventra is a domain-oriented modular monolith deployed as a single-origin full-stack application on **Cloudflare Workers**:

- **Frontend**: React + TypeScript + Vite + Tailwind CSS served via **Cloudflare Workers Static Assets** (`apps/web/dist`), with SPA fallback routing (`not_found_handling: "single-page-application"`).
- **Backend**: Express.js + TypeScript running inside the Cloudflare Workers Node.js compatibility runtime via `httpServerHandler` from `cloudflare:node`, executed first for all `/api/*` paths (`run_worker_first: ["/api/*"]`).
- **Database**: **Cloudflare D1** (SQLite relational database) accessed via Drizzle ORM (`drizzle-orm/d1`) for queries and parameterized D1 SQL + triggers for atomic inventory mutations.
- **Shared Package**: `packages/shared` exports canonical Zod schemas, API response types, machine-readable error codes, currency formatting helpers, and event categories shared by frontend and backend.

## System Architecture Diagram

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

## Request Lifecycle (Backend)

```text
HTTP Request
  -> Request ID & Structured JSON Logger
  -> Security Headers & Request Body Size Guard
  -> Route Dispatch (/api/auth, /api/events, /api/bookings, /api/health)
  -> Origin/CSRF Protection (for cookie-authenticated state-changing calls)
  -> Authentication Middleware (verify HTTP-only JWT cookie or Bearer token)
  -> Authorization Middleware (requireAdmin / ownership check)
  -> Zod Request Validation (shared schemas)
  -> Controller (thin HTTP adapter)
  -> Service / Repository (business logic & atomic D1 SQL)
  -> Centralized Error Handler (maps domain & SQLite constraint errors to JSON envelope)
```

## Module Boundaries (`apps/api/src`)

- `config/`: Environment binding validation and constants.
- `db/`: Drizzle schema (`schema.ts`) and D1 client helpers.
- `errors/`: Typed `AppError` hierarchy (`ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`, `RateLimitError`).
- `middleware/`: `requestContext`, `securityHeaders`, `csrfOriginGuard`, `rateLimiter`, `auth`, `errorHandler`.
- `modules/auth/`: Registration, login, session restoration (`/me`), logout, PBKDF2-SHA256 hashing, JWT signing/verification.
- `modules/events/`: Event listing, search/filtering, admin CRUD, soft-deletion policy, atomic seat additions.
- `modules/bookings/`: Atomic ticket booking, personal booking history, atomic owner-only cancellation.
- `modules/health/`: `/api/health` liveness and `/api/ready` D1 readiness check.
- `utils/`: UTC clock helper, INR integer formatting, OpenAPI document generator.
