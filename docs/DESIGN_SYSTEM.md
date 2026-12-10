# Eventra — Design System

## Brand Identity
- **Name**: Eventra
- **Tagline**: Discover experiences. Book with confidence.
- **Direction**: Editorial clarity meets transactional precision — calm warm-alabaster canvas, crisp botanical-pine primary accents, high-contrast ink typography, tabular numeric alignment for seat counts and INR prices.

## Color Palette

| Token | Value | Usage |
|---|---|---|
| `--background` | `#F7F7F2` | Page canvas |
| `--surface` | `#FFFFFF` | Cards, tables, dialogs, booking panel |
| `--primary` | `#22634D` | Primary actions, active accents |
| `--primary-hover` | `#194D3B` | Hover/active states |
| `--foreground` | `#14251F` | Primary ink & headings |
| `--muted-foreground` | `#65716D` | Secondary labels & metadata (contrast checked >= 4.5:1 on white) |
| `--border` | `#E1E7E3` | Hairline dividers and input borders |
| `--success` | `#15803D` | Confirmed bookings & available status |
| `--warning` | `#B45309` | Limited seats remaining (`<= 10` or `<= 15%`) |
| `--danger` | `#B91C1C` | Sold out, started, destructive errors |

> Accessibility Note: Status is always communicated with both semantic icon/label text and color—never color alone.

## Typography
- **Display & Headings**: `Manrope`, system-ui, sans-serif
- **Body & UI**: `Inter`, system-ui, sans-serif
- **Scale**:
  - Display: `40px` (`2.5rem`) desktop / `30px` mobile
  - Page Heading: `28–32px`
  - Section Heading: `20–24px`
  - Card Heading: `16–18px`
  - Body: `14–16px`
  - Supporting metadata: `12–14px`
- Use `font-variant-numeric: tabular-nums` on prices, seat counts, and booking references.

## Layout & Responsive Breakpoints
- Max container width: `1280px` (`max-w-7xl`)
- Spacing scale: `4px` / `8px` multiples
- Tested viewports: `320px`, `375px`, `390px`, `768px`, `1024px`, `1440px`, `1920px`
- Event Discovery Grid: 1 column (`<640px`), 2 columns (`768px`), 3 columns (`1024px+`).
- Event Details: 2-column split on desktop (left: details, right: sticky booking summary); single column on mobile.
- Admin Portal: Persistent compact left sidebar (`240px`) on desktop, slide-over drawer on mobile, responsive card fallback for small screens alongside full data table on desktop.
