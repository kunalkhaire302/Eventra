# Eventra — REST API Specification

Base URL: `/api` (same-origin Cloudflare Worker, `run_worker_first: ["/api/*"]`)
OpenAPI JSON: `GET /api/openapi.json`

## Response Envelope

### Success
```json
{
  "success": true,
  "message": "Optional status message",
  "data": {}
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "MACHINE_READABLE_CODE",
    "message": "Human-readable explanation",
    "details": {}
  }
}
```

## Endpoints

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| `GET` | `/api/health` | Public | Any | Worker liveness check |
| `GET` | `/api/ready` | Public | Any | D1 connectivity readiness check |
| `GET` | `/api/openapi.json` | Public | Any | OpenAPI 3.1 specification |
| `POST` | `/api/auth/register` | Public | Any | Register new `USER` account and set HTTP-only session cookie |
| `POST` | `/api/auth/login` | Public | Any | Authenticate credentials and set HTTP-only session cookie |
| `POST` | `/api/auth/logout` | Public | Any | Clear HTTP-only session cookie |
| `GET` | `/api/auth/me` | Required | Any | Restore authenticated user profile |
| `GET` | `/api/events` | Required | Any | List upcoming non-deleted events ordered by `startsAt ASC` |
| `GET` | `/api/events/search` | Required | Any | Search/filter upcoming events (`q`, `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`, `availableOnly`, `sort`, `page`, `limit`) |
| `GET` | `/api/events/:id` | Required | Any | Fetch single non-deleted event details |
| `POST` | `/api/events` | Required | `ADMIN` | Create a new event (`201`) |
| `PUT` | `/api/events/:id` | Required | `ADMIN` | Update event details (preserves existing booking prices) |
| `DELETE` | `/api/events/:id` | Required | `ADMIN` | Soft-delete event when no confirmed bookings exist (`409` otherwise) |
| `POST` | `/api/events/:id/add-seats` | Required | `ADMIN` | Atomically add seats to `totalSeats` and `availableSeats` |
| `GET` | `/api/admin/events` | Required | `ADMIN` | Admin list of non-deleted events (including past/sold-out) + overview metrics |
| `POST` | `/api/events/:id/book` | Required | Any | Atomically book `tickets` (`>= 1`) and decrement `availableSeats` (`201`) |
| `GET` | `/api/bookings/me` | Required | Any | Retrieve logged-in user's booking history ordered by `bookedAt DESC` |
| `GET` | `/api/bookings/:id` | Required | Owner | Retrieve single booking owned by the authenticated user |
| `POST` | `/api/bookings/:id/cancel` | Required | Owner | Atomically cancel confirmed booking before event starts and restore seats |

## Currency & Timestamp Conventions
- All monetary values in the API and database use integer minor units (`ticketPriceMinor`, `unitPriceMinor`, `totalPriceMinor` in INR paise, i.e. ₹1 = `100` paise). Search filters `minPrice` and `maxPrice` accept INR major units or minor units clearly documented in the OpenAPI schema (we standardize query params `minPrice` / `maxPrice` in INR rupees matching the UI filter inputs, converted cleanly with `Math.round(val * 100)` or integer validation, documented in OpenAPI).
- All timestamps are canonical UTC ISO-8601 strings (`YYYY-MM-DDTHH:mm:ss.sssZ`).
