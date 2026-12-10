# Eventra 2.0 — UI/UX Design & Engineering Decisions

**Visual Identity:** Eventra — The Experience OS (*Midnight Botanical*)  
**Scope:** Application-wide UI/UX redesign (`apps/web/src`) preserving backend invariants and assessment contracts.

---

## 1. Visual Identity & Semantic Tokens

| Token / Decision | Value | User Problem Solved | UX Principle |
|---|---|---|---|
| **Midnight Botanical Palette** (`index.css`) | Midnight Pine `#102B25`, Botanical Green `#22634D`, Hover `#194D3B`, Electric Lime `#D9F36A`, Warm Canvas `#F7F7F2`, Muted Ink `#56635E` | Baseline screens lacked cohesive product character (`UX-007`) and `#65716D` sat close to the 4.5:1 AA contrast floor (`4.72:1`). Darkening secondary ink to `#56635E` yields `5.85:1` on warm canvas and `6.28:1` on surface white, while Lime `#D9F36A` on Midnight Pine `#102B25` achieves `12.18:1`. | Aesthetic-Usability Effect & Accessibility (WCAG 2.2 AA) |
| **Typography & Tabular Numerals** | Self-hosted `Manrope` (600–800) headings + `Inter` (400–700) body; `tabular-nums` on seat counts, prices, and totals | Price multipliers (`₹1,499` → `₹2,998`) and capacity ratios (`78 / 80`) shifted horizontally when quantities changed. | Consistency, Alignment & Aesthetic-Usability Effect |
| **Restrained 150–250ms Motion** | Hover lift (`-translate-y-0.5`), drawer/modal transitions, `@media (prefers-reduced-motion: reduce)` reset | Subtle feedback confirms interactive affordance without delaying fast flows or causing motion sickness. | Doherty Threshold & Accessibility |

---

## 2. Usability Heuristics & Interaction Principles Across Routes

### Authentication (`/login`, `/register`)
- **Split-Screen Branded Composition (`AuthShell.tsx`)**: Desktop displays an asymmetric Midnight Pine editorial panel highlighting actual product guarantees (*atomic seat reservations*, *HTTP-only cookie protection*, *instant digital passes*) alongside the clean form card (`01-login.png`), collapsing automatically to a single column below `lg` without decorative bloat.
- **Accessible Controls & Recovery**: Enlarged `PasswordInput` show/hide toggle to `h-9 w-9` (`36px` icon target inside `44px` container rhythm) — applying **Fitts's Law** — and kept `autoComplete` attributes + clear server error alerts (`role="alert"`) while omitting unsupported OAuth/password-reset mockups (**Match between system & real world** / honesty).

### Customer Marketplace (`/events`)
- **No Nested Interactive Elements (`EventCard.tsx`)**: Removed `<Button>` inside `<Link>` (`UX-001`); cover thumbnail/title link cleanly while the explicit `"Book tickets"` `LinkButton` provides an independent semantic call-to-action button/link target.
- **URL-Synchronized Search & History (`EventsPage.tsx`)**: Debounced search input stays synchronized with URL search params via `prevUrlQRef` so browser Back/Forward navigation (`UX-004`) restores category/query state accurately without stale overwrites (**User control and freedom**).
- **Clear State Categories & Progressive Disclosure**: Single-click `CategoryChip` filters (`aria-pressed`), collapsible secondary price/date filter drawer (**Hick's Law** & **Progressive Disclosure**), individually removable `FilterChip` pills (**Recognition over recall**), and distinct `"Adjust filter range"` feedback instead of misleading `"Loading events..."` text (**Visibility of system status**).

### Event Details & Checkout (`/events/:id`)
- **Two-Column Reservation Workspace**: `Breadcrumbs` (`Explore events → Category → Event`) anchor hierarchy (`UX-009`), a live `ProgressBar` communicates remaining seat scarcity immediately, and the right-hand booking card stays sticky with bounded height (`lg:max-h-[calc(100dvh-7rem)]`) so the CTA never clips on shorter laptop screens (**Fitts's Law** & **Error Prevention**).
- **Transparent Assessment Mode Copy**: Explicitly communicates that no online payment gateway runs in assessment mode and that server confirmation locks seats atomically at the shown INR unit price (**Trust & Visibility of system status**).

### Digital Ticket Passes & Bookings (`/bookings`, `/bookings/:id`)
- **Tactile Perforated Ticket Pass (`TicketPass.tsx`)**: Styled with a Midnight Pine pass header, bold mono booking reference, perforated dashed divider (`ticket-perforation`), preserved INR snapshot stub (`tickets × unitPriceMinor = totalPriceMinor`), print-optimized `@media print` pass stylesheet, and zero fabricated verification QR codes (**Peak-End Rule** & **Aesthetic-Usability Effect**).
- **Confirmation Safety (`CancelBookingDialog.tsx`)**: Explicitly shows event name, booking reference, ticket count released, irreversibility warning, and server-side owner/start-time rules before mutating D1 (**Error prevention** & **Nielsen Heuristic #5**).

### Enterprise Admin Portal (`/admin`, `/admin/events`, `/admin/events/new`, `/admin/events/:id/edit`)
- **Distinct Operational Workspace (`AdminLayout.tsx`)**: Midnight Pine persistent sidebar with Electric Lime active indicator visually separates administrative workflows from customer shopping, paired with responsive mobile drawer (`Escape` closeable) and breadcrumb headers (**Jakob's Law** & **Consistency**).
- **Real Data Visualizations Without Fabricated Metrics (`AdminDashboardPage.tsx`)**: Renders KPI cards, per-event seat occupancy horizontal bars, category distribution bars, and low-inventory attention alerts strictly computed from live `GET /api/admin/events` D1 data — never inventing revenue trends or conversion funnels.
- **Compact Desktop Table Fit & Mobile Card Alternative (`AdminEventsPage.tsx`)**: Responsive card stack below `md` (`768px`), single unified empty state (`No matching events found.`), and tuned desktop column proportions (`p-0!` `w-8` action buttons on `1280px`, expanding `Seats` label at `2xl`) verified via screenshot (`11-admin-events-table.png`) to eliminate right-edge horizontal overflow.
- **5-Section Form + Live Discovery Preview (`EventForm.tsx`)**: Groups fields into 5 cognitive chunks (**Miller's Law**), renders `<EventCard previewOnly />` live from form inputs without React Router side effects, and attaches a `beforeunload` unsaved-changes guard (**Error prevention**).

### Account Profile (`/profile`)
- **Clear RBAC Capability Overview (`ProfilePage.tsx`)**: Displays verified user name, normalized email, creation timestamp, actual granted permissions (`USER` vs `ADMIN`), and quick navigation without inventing non-functional toggle switches.
