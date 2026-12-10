# Eventra — Cloudflare Deployment & Operations Guide

## Cloudflare Environments
- **Staging Worker**: `eventra-staging` -> `https://eventra-staging.kunalkhaire302.workers.dev`
  - **Staging D1**: `eventra-staging-db` (`37127a90-b117-4ba1-a68e-c485c36ea1c7`)
- **Production Worker**: `eventra` -> `https://eventra.kunalkhaire302.workers.dev`
  - **Production D1**: `eventra-production-db` (`df624e8b-68ec-485b-9d6b-6ceec729b5dd`)

## Secrets Management
Secrets are never stored in `wrangler.jsonc` or Git. Configure via Wrangler CLI or Cloudflare Dashboard:
- `JWT_SECRET`
- `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` (staging/demo seeding only; never ship unrestricted production admin credentials)

## Observability
Both `logs` (`head_sampling_rate: 1`) and `traces` (`head_sampling_rate: 0.1`) are enabled in `wrangler.jsonc`. Every request emits structured JSON logs with `requestId`, `method`, `path`, `status`, `durationMs`, and `errorCode`. Sensitive fields (passwords, JWTs, cookies) are never logged.
