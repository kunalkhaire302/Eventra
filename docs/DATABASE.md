# Eventra — Database Architecture (Cloudflare D1)

## Database Engine & Consistency Strategy

Eventra uses **Cloudflare D1** (SQLite SQL engine) with foreign keys enabled by default (`PRAGMA foreign_keys = ON`).

Because D1 executes writes sequentially at the single-writer SQLite primary and does not support `SELECT ... FOR UPDATE` or multi-round-trip interactive transactions (`BEGIN`/`COMMIT`), Eventra guarantees transactional consistency through:

1. **CHECK Constraints** enforcing non-negative capacity, `available_seats <= total_seats`, positive ticket counts (`>= 1`), non-negative prices, and `total_price_minor = unit_price_minor * tickets`.
2. **Atomic Conditional SQL + Triggers** so validation, price capture, booking insertion, and seat mutation happen inside a single implicit SQLite write transaction.
3. **D1 `batch()`** where multiple dependent reads/writes must succeed or fail together in one round trip.

## Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ EVENTS : "creates (created_by)"
    USERS ||--o{ BOOKINGS : "places (user_id)"
    EVENTS ||--o{ BOOKINGS : "receives (event_id)"

    USERS {
        text id PK
        text name
        text email UK
        text password_hash
        text role "USER | ADMIN"
        text created_at
        text updated_at
    }

    EVENTS {
        text id PK
        text event_code UK
        text name
        text description
        text venue
        text category
        text starts_at "UTC ISO-8601"
        integer ticket_price_minor "INR paise"
        integer total_seats
        integer available_seats
        text image_url
        text created_by FK
        text deleted_at
        text created_at
        text updated_at
    }

    BOOKINGS {
        text id PK
        text booking_reference UK
        text user_id FK
        text event_id FK
        integer tickets
        integer unit_price_minor "INR paise snapshot"
        integer total_price_minor "unit_price_minor * tickets"
        text status "CONFIRMED | CANCELLED"
        text booked_at
        text cancelled_at
        text created_at
        text updated_at
    }

    RATE_LIMITS {
        text key PK
        integer count
        integer reset_at_ms
    }
```

## Core Invariants

After every committed operation:
1. `total_seats = available_seats + SUM(tickets WHERE status = 'CONFIRMED')`
2. `0 <= available_seats <= total_seats`
3. `bookings.total_price_minor = bookings.unit_price_minor * bookings.tickets`
4. `bookings.unit_price_minor` remains immutable even if `events.ticket_price_minor` changes later.
5. `events.event_code` is trimmed, uppercased, and globally unique.
6. A booking cannot transition from `CANCELLED` back to `CONFIRMED`, nor be cancelled twice.

## Atomic Booking Sequence

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant API as Express Worker
    participant D1 as Cloudflare D1

    Client->>API: POST /api/events/:id/book { tickets }
    API->>API: Auth + CSRF + Zod positive integer check
    API->>D1: INSERT INTO bookings (...) SELECT ... FROM events WHERE id = ? AND deleted_at IS NULL AND starts_at > ? AND available_seats >= ?
    Note over D1: Single atomic SQLite write transaction:<br/>BEFORE INSERT trigger re-verifies constraints,<br/>AFTER INSERT trigger decrements available_seats
    alt 0 rows inserted or constraint error
        API->>D1: SELECT id, deleted_at, starts_at, available_seats FROM events WHERE id = ?
        API-->>Client: 404 NOT_FOUND / 409 EVENT_STARTED / 409 SOLD_OUT / 409 INSUFFICIENT_SEATS
    else 1 row inserted
        API-->>Client: 201 Created { bookingReference, tickets, unitPriceMinor, totalPriceMinor, status: CONFIRMED }
    end
```

## Atomic Cancellation Sequence

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant API as Express Worker
    participant D1 as Cloudflare D1

    Client->>API: POST /api/bookings/:id/cancel
    API->>API: Auth + CSRF check
    API->>D1: UPDATE bookings SET status='CANCELLED', cancelled_at=?, updated_at=? WHERE id=? AND user_id=? AND status='CONFIRMED' AND EXISTS (SELECT 1 FROM events e WHERE e.id=bookings.event_id AND e.starts_at > ?)
    Note over D1: AFTER UPDATE OF status trigger restores<br/>events.available_seats += OLD.tickets<br/>ONLY when OLD.status='CONFIRMED' AND NEW.status='CANCELLED'
    alt 0 rows updated
        API->>D1: Inspect booking & event state
        API-->>Client: 404 NOT_FOUND / 403 FORBIDDEN / 409 ALREADY_CANCELLED / 409 EVENT_STARTED
    else 1 row updated
        API-->>Client: 200 OK { id, status: CANCELLED, cancelledAt }
    end
```
