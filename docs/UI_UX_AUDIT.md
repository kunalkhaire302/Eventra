# Eventra 2.0 — Baseline UI/UX & Accessibility Audit

**Audit Date:** 2026-12-11
**Baseline Commit:** `8caa200` (local & staging verified prior to UI/UX transformation)
**Baseline Screenshots:** Archived verbatim under `docs/screenshots/before/` (`01-login.png` – `16-mobile-booking.png`)

---

## Audit Methodology
1. Audited every route and component in `apps/web/src`: `/login`, `/register`, `/events`, `/events/:id`, `/bookings`, `/bookings/:id`, `/profile`, `/admin`, `/admin/events`, `/admin/events/new`, `/admin/events/:id/edit`, `*` (`NotFoundPage`), `UnauthorizedPage`, shared UI primitives, and layout shells.
2. Verified baseline screenshot captures across desktop (`1280px`) and mobile (`375px`–`390px`), measured palette foreground/background contrast ratios programmatically, and inspected DOM semantics/state synchronization.

---

## Verified Findings

| Issue ID | Severity | Route / Area | Component & File | Evidence |
|---|---|---|---|---|
| `UX-001` | **High (Accessibility / HTML Validity)** | `/events` | `apps/web/src/features/events/EventCard.tsx` (L87–89) | Nested interactive elements: `<Link to="/events/...">` wraps `<Button size="sm">Book tickets</Button>`. Invalid interactive HTML (`<a><button></a>`) causes double tab stops and unpredictable screen-reader activation. |
| `UX-002` | **Medium (UX / State Sync)** | `/events` | `apps/web/src/features/events/EventCard.tsx` (L16–17) | `useState(() => resolveEventImage(...))` never updates `imgSrc` when the `event` prop changes (`imageUrl` / `category` update via TanStack Query cache or pagination reuse), risking stale artwork until remount. Missing `loading="lazy"` on below-the-fold cards. |
| `UX-003` | **Medium (Readability / Truncation)** | `/events` | `apps/web/src/features/events/EventCard.tsx` (L67) | Long venues use `<dd className="truncate">` with no accessible `title` or expansion affordance, hiding city/hall details completely. |
| `UX-004` | **High (Navigation / State Sync)** | `/events` | `apps/web/src/pages/EventsPage.tsx` (L15, L30–46) | `searchDraft` state initializes from `searchParams.get("q")` once and never syncs back when URL changes via browser Back/Forward history (`popstate`). Worse, when URL changes back, the 280ms `useEffect` compares stale `searchDraft !== q` and overwrites the restored URL! |
| `UX-005` | **Medium (Accessibility / Filtering)** | `/events` | `apps/web/src/pages/EventsPage.tsx` (L175–201, L92–118) | Category buttons lack `aria-pressed`; category buttons (`min-h-8`) fall under comfortable touch targets; active filter count and individually removable active filter chips are missing; `rangeValidationError` still shows `"Loading events..."` header text (L116) instead of reporting invalid filter state clearly; results changes aren't announced via polite live region. |
| `UX-006` | **Medium (UI Identity / Target Size)** | `/login`, `/register` | `apps/web/src/pages/LoginPage.tsx` (L56–150), `RegisterPage.tsx` | Generic centered single card surrounded by excessive blank `#F7F7F2` space (`before/01-login.png`); password visibility `<button>` uses `p-1` (~24×24px hit area), below WCAG 2.2 AA / Fitts's Law 44px target recommendation. |
| `UX-007` | **High (Accessibility / Contrast)** | Global tokens | `apps/web/src/styles/index.css` (L3–14) & hardcoded hexes | Design tokens are scattered as literal hex values (`#14251F`, `#22634D`, `#65716D`, `#E1E7E3`) across 25+ TSX files instead of centralized semantic CSS tokens; `#65716D` on `#F7F7F2` measures `4.72:1` (tight margin near 4.5:1 AA floor). |
| `UX-008` | **Medium (Accessibility / Landmarks)** | Customer & Admin shells | `CustomerLayout.tsx`, `AdminLayout.tsx` | Missing `"Skip to main content"` skip link; `AppHeader.tsx` links use generic pill styling without Midnight Botanical identity; `AdminLayout.tsx` has no breadcrumb trail or route-context header; `App.tsx` `RouteFallback` renders bare unstyled `"Loading view..."` text (causing `before/11-admin-events-table.png` to capture `Operations overview`/loading transition). |
| `UX-009` | **Medium (UX / Ticket Experience)** | `/bookings`, `/bookings/:id`, `/events/:id` | `BookingsPage.tsx`, `BookingDetailsPage.tsx`, `EventDetailsPage.tsx` | Bookings render as plain rectangular cards (`before/08-my-bookings.png`) rather than a recognizable digital ticket pass with perforated stub, distinct booking details, and optional print support; `/events/:id` lacks breadcrumb trail and mobile quick-book dock / clear short-screen sticky constraint. |
| `UX-010` | **Medium (Enterprise Operations UX)** | `/admin`, `/admin/events`, `/admin/events/new`, `/admin/events/:id/edit` | `AdminDashboardPage.tsx`, `AdminEventsPage.tsx`, `EventForm.tsx` | `/admin` lacks visual inventory utilization / category distribution bars derived from real events (`before/10-admin-overview.png`); `/admin/events/new` & `edit` lack live event card preview, inline field-level error hints, and unsaved-changes guard; `AdminEventsPage` lacks clear result count & sortable/scannable visual seat bar. |
| `UX-011` | **Low (Reuse / System Consistency)** | Shared UI primitives | `apps/web/src/components/ui/*` | Missing reusable `LinkButton`, `Breadcrumbs`, `PageHeader`, `Card`, `KpiCard`, `EmptyState`, `ErrorState`, `Pagination`, `TicketPass`, `CategoryChip`, `FilterChip`, and `ConfirmDialog` primitives—leading to duplicated empty/error card markup across 5 pages. |
| `UX-012` | **Low (Profile & Account Clarity)** | `/profile` | `apps/web/src/pages/ProfilePage.tsx` | Minimal single card showing only name/email/created date without helpful quick-navigation links to upcoming bookings or workspace role permissions summary. |
| `UX-013` | **Medium (Testing / Screenshot Verification)** | E2E capture | `e2e/eventra.spec.ts` | Baseline `before/11-admin-events-table.png` did not assert `Event management` heading before capture, causing `11-admin-events-table.png` to capture prior/loading state. Needs dedicated assertion before screenshot + regression tests for nested button removal & URL back/forward sync. |

---

## Implementation Status Tracker
All items `UX-001` through `UX-013` will be updated to `FIXED` only after implementation and regression verification.
