# Eventra 2.0 — Design System ("The Experience OS" — Midnight Botanical)

## 1. Brand & Visual Direction
- **Identity:** *Eventra — The Experience OS*
- **Aesthetic:** **Midnight Botanical** — high-craft editorial marketplaces meet Stripe/Linear enterprise operational clarity and minimalist perforated digital ticketing.
- **Typography:**
  - **Display & Headings:** `Manrope` (600, 700, 800) with `-0.02em` tracking
  - **Body & UI:** `Inter` (400, 500, 600, 700)
  - **Numeric Alignment:** `font-variant-numeric: tabular-nums` on prices, capacities, booking references, and KPI counters.

## 2. Semantic Color Tokens & Verified Contrast

| Token | Hex | Contrast Verified | Semantic Role |
|---|---|---|---|
| `--color-midnight-pine` | `#102B25` | `15.06:1` w/ white, `12.18:1` w/ Lime | Brand anchor, auth editorial panel, dark pass surfaces |
| `--color-primary` | `#22634D` | `7.09:1` w/ white | Primary interactive buttons, active indicators |
| `--color-primary-hover` | `#194D3B` | `> 8:1` w/ white | Primary hover & active focus accents |
| `--color-accent-lime` | `#D9F36A` | `12.18:1` w/ `#102B25` | High-signal highlight badges & indicators (ALWAYS paired with `#102B25` ink — never white!) |
| `--color-bg` | `#F7F7F2` | Canvas base | Warm editorial paper background |
| `--color-surface` | `#FFFFFF` | Card / Panel base | Elevated white surfaces, dialogs, tables |
| `--color-sage-soft` | `#DDE9E2` | Subtle botanical tint | Active nav pills, focus containers, chip backgrounds |
| `--color-border` | `#E1E7E3` | Hairline structural border | Card, input, and divider hairlines |
| `--color-fg` | `#14251F` | `14.87:1` on `--color-bg` | Primary readable ink |
| `--color-fg-muted` | `#56635E` | `5.85:1` on `--color-bg`, `6.28:1` on white | WCAG AA+ secondary metadata, labels, hints |
| `--color-success` | `#15803D` | `5.02:1` on white | Confirmed bookings, healthy inventory |
| `--color-warning` | `#B45309` | `5.02:1` on white | Limited seats alert |
| `--color-danger` | `#B91C1C` | `6.47:1` on white | Sold out, cancellations, destructive confirmations |

## 3. Spacing, Radii, Elevation & Motion Tokens
- **Spacing Scale:** `4px` / `8px` multiples (`--space-1` through `--space-12`).
- **Component Heights:** Compact `36px` (`min-h-9`), Default `40px` (`min-h-10`), Comfortable/Mobile target `44px` (`min-h-11`).
- **Border Radii:** Inputs/buttons `8px` (`rounded-lg`), Cards/Passes `12px–16px` (`rounded-xl` / `rounded-2xl`), Badges/Chips `6px` / full.
- **Shadows:** `--shadow-xs`, `--shadow-sm`, `--shadow-md`, `--shadow-dialog` (subtle elevation without heavy blur).
- **Z-Index Scale:** Sticky header (`z-40`), Sticky booking rail (`z-20`), Modal/Drawer/Toast (`z-50`).
- **Motion:** Restrained `150ms–220ms cubic-bezier(0.22, 1, 0.36, 1)`, fully disabled under `@media (prefers-reduced-motion: reduce)`.

## 4. Reusable Primitives (`apps/web/src/components/`)
- `ui/Button.tsx` (`Button`, `LinkButton`, `IconButton`)
- `ui/Input.tsx` (`Input`, `PasswordInput`, `Textarea`, `Select`, `FieldWrapper`)
- `ui/Badge.tsx` (`Badge`, `AvailabilityBadge`, `CategoryChip`, `FilterChip`)
- `ui/Card.tsx` (`Card`, `KpiCard`)
- `ui/Feedback.tsx` (`EmptyState`, `ErrorState`, `Skeleton`, `EventCardSkeleton`, `ProgressBar`)
- `ui/Navigation.tsx` (`Breadcrumbs`, `PageHeader`, `Pagination`, `Tabs`)
- `ui/Modal.tsx` (`Modal`, `ConfirmDialog`)
- `ui/Toast.tsx` (`ToastProvider`, `useToast`)
- `features/bookings/TicketPass.tsx` (recognizable perforated digital ticket pass + print stylesheet + crisp 320×180 thumbnail)
- `lib/eventImages.ts` (responsive WebP image resolution + 3-tier loop-free fallback architecture)

## 5. Photographic Asset Architecture (`apps/web/public/images/`)
- **Source & Provenance:** `16` licensed real-world photographs (`47` optimized `.webp` files, `2,791.2 KB` total) documented in [`docs/IMAGE_CREDITS.md`](./IMAGE_CREDITS.md).
- **Responsive Dimensions & Budgets:**
  - Auth editorial panels (`auth/`): `1600×1200` + `800×600` WebP (`93 KB` / `30 KB`), overlaid with dark Midnight Pine scrim (`from-[#102B25]/88`) to maintain `> 9:1` contrast.
  - Event detail hero (`hero` variant): `1600×900` WebP (`42 KB` – `252 KB`) with `fetchPriority="high"` and responsive `srcSet`.
  - Marketplace discovery cards (`card` variant): `800×450` WebP (`17 KB` – `88 KB`) with `loading="eager"` + `decoding="sync"` on top 3 LCP cards and `loading="lazy"` below the fold.
  - Ticket passes & admin table thumbnails (`thumb` variant): `320×180` WebP (`5 KB` – `17 KB`).
- **3-Tier Loop-Free Fallback Chain (`getNextFallbackImage`):** Custom/event image → local category photo (`/images/categories/{category}.webp`) → universal Eventra auditorium fallback (`/images/branding/universal-fallback.webp`) → stop (`null`).
