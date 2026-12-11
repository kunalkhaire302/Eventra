# Eventra 3.0 — Verification & Test Report Index

This document mirrors the canonical test execution ledger at [`reports/TEST_REPORT.md`](../reports/TEST_REPORT.md) and UI/UX QA evidence at [`docs/UI_UX_QA_REPORT.md`](./UI_UX_QA_REPORT.md).

## Latest Verified Suite Results (Eventra 3.0 — Velvet Noir)

- **Branch:** `feat/eventra-v3-velvet-noir` (local verification; not yet deployed to Staging/Production)
- **Static Checks:** `npm run lint` (`0` errors, `0` warnings), `npm run typecheck` (`cf:types` + `tsc --noEmit` across `@eventra/shared`, `@eventra/api`, `@eventra/web` passed), `npm run build` (`vite build`, `index.js` `473.26 kB` / `142.40 kB` gzip).
- **Backend (`@eventra/api` + Cloudflare `workerd` + D1):** **36 / 36 tests passed** across 9 test files (**96.06% Lines**, 95.66% Statements, 81.31% Branches, 100% Functions), including 4 parallel D1 concurrency scenarios.
- **Frontend (`@eventra/web` + Vitest + RTL):** **32 / 32 tests passed** across 12 test files (**81.56% Lines**, 80.91% Statements, 78.84% Branches, 72.69% Functions), including `VelvetNoirV3.test.tsx`, `AuditRegressions.test.tsx`, and `AccessibilityAndInteractions.test.tsx`.
- **Playwright End-to-End (`e2e/eventra.spec.ts` against local `wrangler dev`):** **3 / 3 specs passed** in `24.5s`, capturing 16 screenshots (`docs/screenshots/v3/`), verifying 9 responsive viewports (`320px`–`1920px`) with `0` horizontal overflow, `tableOverflow === false` at `1280px`, `0` broken images, `0` console errors, `FCP = 848ms`, `LCP = 848ms`, and `CLS = 0.0002` ([`reports/browser-metrics.json`](../reports/browser-metrics.json)).
- **Lighthouse & Interaction Timing (`wrangler dev`):**
  - `/login`: **Performance `100`**, **Accessibility `100`**, **Best Practices `96`**, `FCP 0.9s`, `LCP 0.9s`, `CLS 0`, `TBT 10ms`.
  - `/events`: **Performance `86`**, **Accessibility `100`**, **Best Practices `100`**, `FCP 0.8s`, `LCP 3.8s` (local HTTP/1.1 Slow-4G throttling behind `/api/auth/me`), `CLS 0.002`, `TBT 180ms`; live chip-click INP measured at **`106ms`**.
- **Prior Live Baseline (Eventra 2.0 on Staging & Production):**
  - Remote Staging HTTP Concurrency: **7 / 7 scenarios passed** with `invariant_diff = 0` (`eventra-staging-db`).
  - Non-Destructive Production Smoke & Telemetry: **16 / 16 probes** + **47 / 47 WebP assets (`2,858,154` bytes)** + **`0` runtime errors**.

See [`reports/TEST_REPORT.md`](../reports/TEST_REPORT.md) for the complete module breakdown and command ledger.
