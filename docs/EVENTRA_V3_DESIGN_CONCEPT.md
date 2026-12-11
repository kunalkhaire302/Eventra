# Eventra 3.0 — Structural Design Concepts & Architectural Selection ("Velvet Noir")

**Date:** 2026-12-11  
**Branch:** `feat/eventra-v3-velvet-noir`  
**Identity:** *Eventra — Beyond the Ticket*  
**Design System:** *Velvet Noir* (`#151218` Velvet Black, `#512B40` Deep Bordeaux, `#D7B98E` Champagne Gold, `#F6F1EA` Warm Ivory, `#B99BAA` Dusty Mauve, `#35232E` Smoked Plum)

---

## 1. Why a Structural Redesign Was Required

Inspecting Eventra 2.0 across desktop (`1280px–1920px`) and mobile (`320px–430px`) screenshots revealed that while Eventra 2.0 achieved strong accessibility contrast and transactional reliability, its spatial architecture still followed conventional CRUD/SaaS templates:

1. **Uniform Rounded-Box Composition:** Almost every section — hero banners, filter toolbars, event listings, detail descriptions, booking stubs, and 5 KPI boxes — sat inside identical `rounded-2xl` white bordered cards.
2. **Repetitive Discovery Grid:** `/events` followed a generic marketplace script (top banner + white search box + 3-column grid of identical cards), giving equal weight to featured and routine listings and offering no curated collection discovery.
3. **Authentication Card-in-Box Pattern:** `/login` and `/register` placed a generic white rounded form card in the center of a blank right-hand canvas.
4. **Generic SaaS Overview & Cramped Admin Table:** `/admin` opened with five large uniform KPI cards across the top, while `/admin/events` squeezed thumbnail, event name, venue, code, date, price, inventory bar, badge, and 4 square action buttons into narrow columns that truncated real titles (`Winter Symphony ...`, `The Glass Verand...`).
5. **Visual Asset Timing:** `TicketPass` lazy-loaded above-the-fold thumbnails on `/bookings`, producing dark placeholder rectangles in initial viewport paints (`docs/screenshots/v2/08-my-bookings.png`).

---

## 2. Three Velvet Noir Structural Concepts Evaluated

All three concepts share the exact **Velvet Noir** palette and **Bodoni Moda + Manrope + Inter** typography scale, but test fundamentally different spatial architectures:

### Concept A — *The Darkroom Curtain* (Full-Bleed Monolith & Drawer Checkout)
- **Structure:** Continuous Velvet Black (`#151218`) vertical lookbook stream across customer routes; clicking any event opens a slide-over booking drawer rather than a dedicated story layout; Eventra Studio uses dark Smoked Plum (`#35232E`) tables.
- **Pros:** Dramatic theatrical contrast across every screen; compact booking click path.
- **Cons:** Sustained dark tables and dense forms in Admin reduce operational scanning clarity; drawer-only details squeeze rich event storytelling and mobile keyboard ergonomics; conflicts with the architectural dark-vs-ivory contrast principle.

### Concept B — *Architectural Folio & Eventra Studio* (**SELECTED**)
- **Structure:** Deliberate **editorial dark-to-ivory rhythm** pairing full-bleed Velvet Black photographic stages (`#151218`) with open Warm Ivory (`#F6F1EA`) architectural hairlines (`1px solid #DED5D8`) and sharp-edged editorial frames (`rounded-md` / `rounded-lg` instead of uniform bubbly `rounded-2xl` wrappers):
  - **Customer Shell (`Editorial Masthead + Mobile Bottom Dock`):** Single architectural navigation bar (`Eventra` wordmark · `Discover` · `What's On` · `My Passes` · account menu & optional `Studio` entry for admins), supplemented on mobile (`< md`) with an accessible 44px bottom navigation dock while keeping page content padded cleanly above it.
  - **The Experience Edit (`/events`):** Five structural bands on unfiltered discovery — (1) Cinematic asymmetric Velvet Black editorial opening with Bodoni Moda headline (*"Life happens outside the ordinary."*), which auto-condenses when active filters exist so results jump straight above the fold; (2) Architectural rule-bounded **Experience Finder** (*"What do you feel like experiencing?"*); (3) Asymmetric **Curated Experience Collections** generated exclusively from supported `EVENT_CATEGORIES`; (4) Multi-scale **Upcoming Experiences** cadence (Spotlight Lead horizontal showcase + Editorial Pair + Chronological Program Ledger); (5) Restrained Smoked Plum closing rail linking to Discovery and The Vault.
  - **The Experience Story (`/events/:id`):** Top full-bleed Velvet Black stage showcasing crisp photography, Bodoni Moda title, and metadata strip, transitioning into a two-column Warm Ivory narrative + bounded sticky White Surface (`#FFFCF8`) reservation rail with Deep Bordeaux CTA.
  - **The Entrance (`/login`, `/register`):** Full-bleed asymmetric `55 / 45` split with unboxed architectural typography directly on Warm Ivory on the right — eliminating the redundant "card inside a panel" wrapper.
  - **The Vault & Signature Passes (`/bookings`, `/bookings/:id`):** Confirms upcoming reservations inside **Signature Velvet Noir Ticket Passes** (Velvet Black + Deep Bordeaux pass body with Champagne Gold references, Bodoni Moda event display title, realistic tear perforation, eager `320×180` photography, tabular pricing, honest non-scannable statement, and grayscale print stylesheet), while past/cancelled records use compact ledger passes.
  - **Eventra Studio (`/admin*`):** Distinct operational aesthetic featuring a sleek Velvet Black navigation rail with Champagne Gold active indicator bars, a top **Operational Telemetry Strip** replacing bloated KPI card rows, accessible horizontal inventory bars (`Deep Bordeaux`, `Dusty Mauve`, `Champagne Gold`) with textual alternatives, a legible 2-line `/admin/events` table with no clipped titles at `1280px`, and a split-pane **Experience Builder**.
- **Pros:** Structural contrast across every single route; clear functional separation between editorial Customer discovery and precision Admin operations; preserves crisp Warm Ivory legibility for scanning & forms; leverages all 16 real photographs cleanly.
- **Cons:** Higher component authoring effort to introduce distinct lead/chronological event compositions and mobile bottom-bar spacing guards.

### Concept C — *Timeline Ledger & Split Stream* (Typographic Schedule First)
- **Structure:** Chronological schedule-first ledger with inline tiny thumbnails across customer and admin screens, prioritizing dense agenda scanning over large-scale photography.
- **Pros:** Extremely fast scanning for repeat power users and compact vertical footprint.
- **Cons:** Underutilizes the 47 optimized WebP photographs, loses emotional storytelling on `/events` and `/bookings`, and makes customer and admin screens feel structurally too similar.

---

## 3. Comparative Evaluation Matrix

| Evaluation Dimension | Concept A (Darkroom Curtain) | Concept B (Architectural Folio & Studio) | Concept C (Timeline Ledger) |
|---|---|---|---|
| **Navigation Clarity** | Good (drawer state can obscure deep links) | **Strong** (`Discover`, `What's On`, `My Passes`, `Studio`, mobile bottom dock) | Good (flat top bar) |
| **Visual Originality** | High (cinematic dark lookbook) | **Highest** (intentional dark/ivory rhythm, asymmetric editorial bands, signature pass) | Moderate (resembles Linear / editorial index) |
| **Information Hierarchy** | Medium (everything competes at equal dark contrast) | **Strong** (editorial spotlight -> collections -> chronological index -> precision Studio) | Strong for text, weak for emotion |
| **Responsive Mobile Ergonomics** | Risk of drawer-keyboard collisions | **Strong** (tailored mobile header + dock, unclipped sticky booking) | Strong |
| **Accessibility (WCAG 2.2 AA)** | Harder to maintain long-form contrast on dark tables | **Verified AA/AAA** (`15.15:1` ink/ivory, `9.91:1` champagne/velvet, `11.60:1` white/bordeaux) | High |
| **Engineering Feasibility** | High drawer state complexity | **Optimal** (clean decomposition over existing React Router + TanStack Query architecture) | High |

**Decision:** Adopt **Concept B — Architectural Folio & Eventra Studio**. All backend endpoints, D1 database constraints, Zod schemas, URL search-parameter semantics, RBAC protections, and test assertions remain intact while every page assumes its own tailored spatial composition.
