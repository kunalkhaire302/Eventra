# Eventra — UI/UX Design & Engineering Decisions (2.0 → 3.0 Velvet Noir)

**Current Visual Identity:** Eventra 3.0 — *Beyond the Ticket* (**Velvet Noir** & **Eventra Studio**)  
**Scope:** Structural frontend transformation across all customer and administrative routes while preserving backend D1 transactional invariants and assessment compliance.

---

## 1. Visual Identity & System Evolution (Velvet Noir)

| Decision | Value / Architecture | User Problem Solved | UX & Engineering Principle |
|---|---|---|---|
| **Velvet Noir Semantic Palette** (`index.css`) | Velvet Black `#151218`, Deep Bordeaux `#512B40`, Champagne Gold `#D7B98E`, Warm Ivory `#F6F1EA`, White Surface `#FFFCF8`, Primary Ink `#211A20` (`15.15:1` on Ivory), Muted Ink `#6D6068` (`5.30:1` on Ivory) | Eliminated generic Midnight Botanical green/lime dashboard tropes while proving WCAG 2.2 AA contrast mathematically across dark editorial and light reading surfaces. | Aesthetic-Usability Effect & Accessibility (WCAG 2.2 AA) |
| **3-Typeface Editorial Hierarchy** | `Bodoni Moda` (`600` + `500 italic`, Vite-preloaded) for editorial display; `Manrope` (`700`) for product headers; `Inter` (`400`, `600`) for forms/tables + `tabular-nums` | Distinguishes brand storytelling from operational precision without delaying mobile paint (`Bodoni Moda` preloaded cleanly in `dist/index.html`). | Visual Hierarchy & Consistency |
| **Architectural Hairline Framing** | Tightened corner radii (`2px–10px`), open hairline-divided sections replacing repetitive white rounded boxes across Auth, Events, Story, and Builder | Removed card-inside-card visual clutter (`V3-001`, `V3-003`, `V3-005`) while retaining clear interaction boundaries where needed. | Gestalt Principles (Proximity & Common Region) |
| **Bundle Tree-Shaking & Lazy Chunks** | Added `"sideEffects": false` on `@eventra/shared` and lazy-loaded secondary customer/admin routes | Stripped Zod/form dependencies (`~134 kB`) out of initial discovery bundles (`473 kB` main JS) for snappy initial load and routing. | Doherty Threshold & Performance Engineering |

---

## 2. Route-by-Route Usability Heuristics & Structural Decisions

### The Entrance (`/login`, `/register` — `AuthShell.tsx`)
- **Asymmetric 55 / 45 Editorial Entrance:** Velvet Black concert photography panel pairs *Bodoni Moda* editorial storytelling with an unboxed Warm Ivory authentication column (**Fitts's Law** 44px inputs, `h-9 w-9` accessible `PasswordInput` toggle, `autoComplete`, and zero fake OAuth or reset controls).
- **Mobile-First Form Priority:** Compact Velvet Black masthead places inputs cleanly above the fold on small screens (`< lg`).

### The Experience Edit (`/events` — `EventsPage.tsx`, `CuratedCollections.tsx`, `UpcomingExperiences.tsx`)
- **Auto-Condensing Editorial Stage:** Shows cinematic editorial introduction on unfiltered browse while collapsing seamlessly when filters/search are active so matching events appear immediately above the fold (**Flexibility and efficiency of use**).
- **Single-Row Finder (`Select fullWidth={false}`):** Fixed Eventra 2.0's right-column Select wrapping so Keyword search, Sort, and `Filters` align on one row (`03-event-discovery.png`), while keeping debounced URL Back/Forward synchronization (`prevUrlQRef`), `aria-pressed` category controls, removable `FilterChip` pills (**Recognition over recall**), and `"Adjust filter range"` error states (**Error prevention**).
- **Asymmetric 7-Category Collections:** Surfaces `CONCERT`, `CONFERENCE`, `SPORTS`, `WORKSHOP`, `THEATRE`, `FESTIVAL`, and `OTHER` cleanly without uniform category card grids; uses distinct accessible labels (`Explore Ideas in Motion — Conference`).
- **3-Tier Chronological Composition:** Separates `Featured Next` Spotlight Lead, Showcase Pair, and `Chronological Programme` ledger without duplicating records across bands, falling back to a unified grid during active searches.

### The Experience Story (`/events/:id` — `EventDetailsPage.tsx`)
- **Full-Bleed Stage into Bounded Reservation Rail:** Presents cover artwork and metadata prominently in Velvet Black above the Warm Ivory narrative and bounded sticky White Surface checkout (`lg:max-h-[calc(100dvh-7.5rem)]`) with Deep Bordeaux booking CTA and honest assessment-mode disclosure (**Visibility of system status** & **Error prevention**).

### The Vault & Signature Passes (`/bookings`, `/bookings/:id` — `BookingsPage.tsx`, `TicketPass.tsx`)
- **Velvet Noir Signature Digital Pass (`TicketPass.tsx`):** Velvet Black + Smoked Plum upper ticket body with Champagne Gold reference monogram, eager `320×180` thumbnails for visible passes (fixing `V3-002`), perforated tear line, Warm Ivory price-snapshot stub, print stylesheet (`@media print`), and explicit statement that no fake QR verification exists (**Peak-End Rule** & honesty).
- **Owner-Safe Cancellation (`CancelBookingDialog.tsx`):** Displays selected event, booking reference, ticket quantity released, and pre-event restriction rules prior to irreversible cancellation (**Nielsen Heuristic #5**).

### Customer Navigation Shell (`AppHeader.tsx`, `CustomerLayout.tsx`)
- **Minimal Editorial Masthead & Mobile Bottom Dock:** Desktop exposes crisp underline links (`Discover`, `What's On`, `My Passes`, `Eventra Studio` for admins); mobile adds a 44px Velvet Black bottom quick dock (`Discover`, `What's On`, `My Passes`, `Account`) with safe-area padding (`pb-20 md:pb-0`) and `Toast` offset (`bottom-20 md:bottom-4`) so fixed controls never collide (**Fitts's Law** & **User control and freedom**).

### Eventra Studio Admin Workspace (`/admin*`)
- **Role-Separated Operations Atelier (`AdminLayout.tsx`):** Slim `w-60` Velvet Black rail with Champagne left active bar visually isolates administration from consumer storytelling (**Jakob's Law** & **Consistency**).
- **Operational Telemetry Strip (`AdminDashboardPage.tsx`):** Replaced bloated KPI grid cards with compact left-ruled real-DB metrics, Bordeaux/Velvet/Mauve utilization bars, inventory attention list, and operational schedule (**Aesthetic & minimalist design**).
- **Unclipped Event Table (`AdminEventsPage.tsx`):** Generous title space + `56×32` eager thumbnails + single-row toolbar fit all columns & 4 actions inside `1280px` (`tableOverflow === false`), collapsing cleanly to stacked cards below `md` (**Mobile-first adaptation**).
- **Split-Pane Experience Builder (`EventForm.tsx`):** Open numbered authoring rules (`01`–`05`) paired side-by-side with a live Velvet Black customer card preview (`EventCard previewOnly`) + `beforeunload` dirty guard (**Miller's Law** & **Error prevention**).

### The Personal Space (`/profile` — `ProfilePage.tsx`)
- Displays verified member metadata, normalized email, session creation date, and explicit RBAC capability list with zero fake toggles (**Match between system & real world**).

---

## Historical Eventra 2.0 Notes (Retained Context)

Eventra 2.0 previously introduced Midnight Botanical contrast hardening, single-link `EventCard` accessibility (`UX-001`), URL Back/Forward filter synchronization (`UX-004`), `TicketPass`, and 47 real WebP photographic assets — all structural and test engineering foundations carried directly forward into Eventra 3.0.
