# Eventra 3.0 — Velvet Noir Design System (*Beyond the Ticket*)

## 1. Brand & Visual Direction

- **Identity:** *Eventra — Beyond the Ticket*
- **Design System:** **Velvet Noir** (Editorial dark-to-ivory architectural rhythm paired with **Eventra Studio** enterprise operations)
- **Visual Philosophy:** *Life happens outside the ordinary. Discover experiences worth being there for. Moments worth living. Experience more. Remember everything.*
- **Typography:**
  - **Editorial Display (`font-editorial`):** `Bodoni Moda` (600 Roman + 500 Italic, Latin subsets preloaded via `vite.config.ts`) — cinematic headlines, hero statements, curated collection titles, event detail titles, and signature digital ticket typography.
  - **Product Headings (`font-display`):** `Manrope` (700) — page headings, section bars, event titles in operational contexts, and quantitative studio metrics.
  - **Functional UI (`font-sans`):** `Inter` (400, 600) — navigation, controls, forms, metadata, tables, filters, and policy copy.
  - **Numeric Alignment:** `font-variant-numeric: tabular-nums` on INR prices, booking totals, inventory capacities, and studio metrics.

---

## 2. Semantic Color Tokens & Verified WCAG 2.2 AA Contrast

| Token | Hex | Verified Contrast Ratio | Semantic Role |
|---|---|---|---|
| `--color-velvet` | `#151218` | `16.52:1` w/ Ivory, `9.91:1` w/ Champagne | Velvet Black dark stages, top masthead, Studio sidebar, digital ticket body |
| `--color-plum` | `#35232E` | `7.43:1` w/ `#C6B4B9`, `7.84:1` w/ Champagne | Elevated dark panels, ticket masthead, active Studio nav background |
| `--color-bordeaux` | `#512B40` | `11.60:1` w/ `#FFFCF8`, `10.56:1` w/ Ivory | Primary light-surface actions, active underlines, category tags |
| `--color-bordeaux-hover` | `#402031` | `> 12:1` w/ white | Primary hover state on light surfaces |
| `--color-champagne` | `#D7B98E` | `9.91:1` w/ Velvet Black, `7.84:1` w/ Plum | Dark-surface CTAs, luxury hairlines, active dark highlights (NEVER used as light-surface body ink) |
| `--color-champagne-hover` | `#E4CBA8` | `> 10:1` w/ Velvet Black | Hover state for dark-surface Champagne actions |
| `--color-mauve` | `#B99BAA` | `7.36:1` w/ Velvet Black | Secondary chart accents & tonal balance |
| `--color-bg` / `--color-ivory` | `#F6F1EA` | Light canvas base | Warm Ivory architectural application background |
| `--color-surface` | `#FFFCF8` | White Surface | Elevated panels, dialogs, booking summary rail, management tables |
| `--color-surface-subtle` | `#EFE8DE` | Subtle warm fill | Secondary button resting fill & progress track |
| `--color-fg` | `#211A20` | `15.15:1` on Ivory, `16.65:1` on `#FFFCF8` | Primary high-contrast body & heading ink |
| `--color-fg-muted` | `#6D6068` | `5.30:1` on Ivory, `5.83:1` on `#FFFCF8` | Secondary metadata, labels, hints (exceeds 4.5:1 AA floor) |
| `--color-dark-fg` | `#F6F1EA` | `16.52:1` on Velvet Black | Primary text on dark stages |
| `--color-dark-muted` | `#C6B4B9` | `9.39:1` on Velvet Black, `7.43:1` on Plum | Supporting ink on dark stages |
| `--color-border` / `--color-border-strong` | `#DED5D8` / `#C6B9BF` | Hairline rules | Architectural section & form separators |
| `--color-dark-border` | `#46343F` | Dark rules | Dividers inside Velvet Black / Smoked Plum frames |
| `--color-success` | `#23734D` | `5.65:1` on `#FFFCF8`, `7.55:1` (`#1A5C3D` on `#ECFDF5`) | Confirmed passes & healthy inventory |
| `--color-warning` | `#9A5B17` | `5.29:1` on `#FFFCF8` | Limited inventory warning |
| `--color-danger` | `#B4233A` | `6.33:1` on `#FFFCF8` | Sold out, cancellation confirm, validation errors |

---

## 3. Architectural Geometry, Elevation & Motion Tokens

- **4px/8px Grid & Tightened Radii:** `--radius-xs: 2px`, `--radius-sm: 4px`, `--radius-md: 6px`, `--radius-lg: 10px` (replacing excessive rounded bubbles with crisp architectural framing).
- **Shadows:** `--shadow-xs`, `--shadow-sm`, `--shadow-md`, `--shadow-dialog` (deep warm `#151218` alpha shadows).
- **Z-Index Layers:** `--z-sticky: 20`, `--z-dock: 35`, `--z-header: 40`, `--z-overlay: 50`.
- **Intentional Motion (`160ms–340ms`):** `cubic-bezier(0.22, 1, 0.36, 1)` hover transitions, underline tab reveals, and subtle image zoom; completely disabled under `@media (prefers-reduced-motion: reduce)`.
- **Print Styling:** `@media print` strips shells/docks and converts `.print-ticket` into crisp grayscale ink on white with `break-inside: avoid`.

---

## 4. Reusable Components & Route Compositions

- **UI Primitives (`apps/web/src/components/ui/`):** `Button` (`primary`, `velvet`, `champagne`, `secondary`, `outline`, `danger`, `ghost`), `LinkButton`, `IconButton`, `Input`, `PasswordInput`, `Textarea`, `Select` (with `fullWidth` toggle), `FieldWrapper`, `Badge`, `AvailabilityBadge`, `CategoryChip` (`aria-pressed`), `FilterChip`, `Card`, `KpiCard` (architectural left-rule strip), `EmptyState`, `ErrorState`, `ProgressBar`, `Modal`, `Breadcrumbs`, `PageHeader` (supports `editorialTitle`), `Pagination`, `Tabs`, `Skeleton`, `EventCardSkeleton`, `ToastProvider`.
- **Shells (`apps/web/src/components/layout/`):**
  - `AppHeader` + `CustomerLayout`: Velvet Black editorial masthead (`Discover`, `What's On`, `My Passes`, `Eventra Studio` for admins, Radix account dropdown) + responsive bottom navigation dock on viewports `< md`.
  - `AdminLayout`: **Eventra Studio** operations workspace (Velvet Black sidebar with Champagne active border accent + Warm Ivory main workspace).
- **Domain Modules:**
  - `AuthShell` (**The Entrance**): `55 / 45` photographic editorial split with unboxed Warm Ivory entrance form.
  - `CuratedCollections` & `UpcomingExperiences` (**The Experience Edit**): Asymmetric 7-category mosaic + Spotlight Lead + Feature Pair + Chronological Programme Ledger.
  - `EventDetailsPage` (**The Experience Story**): Velvet Black stage header + Warm Ivory story + bounded sticky reservation rail.
  - `TicketPass` (**The Vault Signature Pass**): Velvet Black & Smoked Plum body, Champagne Gold pass reference, eager visible artwork, notched perforation, and Warm Ivory stub.
  - `EventForm` (**Split-Pane Experience Builder**): Open numbered architectural sections + sticky Velvet Black Live Customer Preview.

---

## 5. Photographic Assets (`apps/web/public/images/` & `docs/IMAGE_CREDITS.md`)

Preserves all **16 real licensed photographs (`47` responsive `.webp` files, `2,791.2 KB`)** with `srcSet`, `sizes`, explicit dimensions, Vite-preloaded editorial typography, eager LCP loading on lead artwork & visible vault passes, and loop-free 3-tier error fallback (`resolveEventImage` -> `getCategoryFallbackImage` -> `UNIVERSAL_FALLBACK_IMAGE`).
