# Eventra 3.0 — Verification & Test Report Index

This document mirrors the canonical test execution ledger at [`reports/TEST_REPORT.md`](../reports/TEST_REPORT.md) and UI/UX QA evidence at [`docs/UI_UX_QA_REPORT.md`](./UI_UX_QA_REPORT.md).

## Latest Verified Suite Results (Eventra 3.0 — Velvet Noir)

- **Production Deployment Verified:** `https://eventra.kunalkhaire302.workers.dev` (Version `c025c39b-a743-4957-aa2c-5ff3ff7d18e8`, `eventra-production-db`: `16 / 16` non-destructive API & security probes, `47 / 47` WebP HTTP `200`, `7` events, `invariant_violations = 0`)
- **Staging Deployment Verified:** `https://eventra-staging.kunalkhaire302.workers.dev` (Version `bc8881b0-52d0-4f1c-92ab-7a34bbea3dde`, `eventra-staging-db`)
- **Static Checks & Build:** `npm run lint` (`0` errors, `0` warnings), `npm run typecheck` (`cf:types` + `tsc --noEmit` across `@eventra/shared`, `@eventra/api`, `@eventra/web` passed), `npm run build` (`index.js` `171.00 kB` / `48.68 kB` gzip, `react-vendor` `249.61 kB` / `79.34 kB` gzip).
- **Backend (`@eventra/api` + Cloudflare `workerd` + D1):** **36 / 36 tests passed** across 9 test files (**96.06% Lines**, 95.66% Statements, 81.31% Branches, 100% Functions), including 4 parallel D1 concurrency scenarios.
- **Frontend (`@eventra/web` + Vitest + RTL):** **33 / 33 tests passed** across 12 test files (**81.70% Lines**, 81.04% Statements, 78.84% Branches, 72.79% Functions), including `VelvetNoirV3.test.tsx`, `AuthForms.test.tsx` demo credentials test, `AuditRegressions.test.tsx`, and `AccessibilityAndInteractions.test.tsx`.
- **Playwright End-to-End (Live Staging `eventra-staging`):** **3 / 3 specs passed** in `1.1m`, capturing 16 screenshots (`docs/screenshots/v3/`), verifying 9 responsive viewports (`320px`–`1920px`) with `0` horizontal overflow, `tableOverflow === false` at `1280px`, `0` broken images, `0` console errors, `FCP = 1740ms`, `LCP = 1780ms`, and `CLS = 0.0001` ([`reports/browser-metrics.json`](../reports/browser-metrics.json)).
- **Live Staging Assets, Concurrency & Lighthouse:**
  - `47 / 47` WebP assets HTTP `200` (`2,858,154` bytes served); `7 / 7` parallel HTTPS concurrency checks passed; `eventra-staging-db` verified (`15` events, `invariant_violations = 0`).
  - Desktop `/events` Lighthouse: **Performance `90`**, **Accessibility `100`**, **Best Practices `100`**, `FCP 0.7s`, `LCP 0.9s`, `TBT 10ms`, `CLS 0.001`.
  - Mobile `/login` Lighthouse: **Performance `88`**, **Accessibility `100`**, **Best Practices `96`**, `FCP 1.1s`, `LCP 1.1s`, `CLS 0` (`benchmarkIndex: 864`).
  - Mobile `/events` Lighthouse: **Performance `73`**, **Accessibility `100`**, **Best Practices `100`**, `FCP 1.3s`, `LCP 2.8s`, `TBT 720ms` (down 7x from `5,140ms`), `CLS 0.002` (`benchmarkIndex: 781.5`), Chrome Event Timing INP **`≤ 32ms`**.

See [`reports/TEST_REPORT.md`](../reports/TEST_REPORT.md) for the complete module breakdown and command ledger.
