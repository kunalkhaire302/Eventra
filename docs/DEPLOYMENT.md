# Eventra — Cloudflare Deployment & Operations Guide

## Cloudflare Environments

| Environment | Worker Name | Public URL | Version ID (Latest Deployed) | D1 Database Binding |
|---|---|---|---|---|
| **Staging** | `eventra-staging` | `https://eventra-staging.kunalkhaire302.workers.dev` | `b1c9ad7d-83f5-448e-8a4c-65cd7ee55af9` | `eventra-staging-db` (`37127a90-b117-4ba1-a68e-c485c36ea1c7`) |
| **Production** | `eventra` | `https://eventra.kunalkhaire302.workers.dev` | `d289feb9-3b1b-4291-b4b6-6972dd25745d` | `eventra-production-db` (`df624e8b-68ec-485b-9d6b-6ceec729b5dd`) |

## Secrets Management

Secrets are never stored in `wrangler.jsonc` or Git. Both environments have independent cryptographically random `JWT_SECRET` secrets uploaded via `wrangler secret put JWT_SECRET --env <staging|production>`.

- **Staging Evaluator Accounts**: Demo customer (`alex@eventra.local`) and demo administrator (`admin@eventra.local`) accounts are seeded in the isolated `eventra-staging` environment for full workflow evaluation.
- **Production Safety**: `eventra-production-db` seeds the demo events and non-privileged customer demo user (`alex@eventra.local`), while the production administrator user uses an unpublished randomly generated password.

## Observability & Logs

Both `logs` (`head_sampling_rate: 1`) and `traces` (`head_sampling_rate: 0.1`) are enabled in `wrangler.jsonc`. Every request emits structured JSON logs containing `requestId`, `method`, `path`, `status`, and `durationMs` (sensitive fields such as passwords, JWTs, and cookies are never logged).

Inspect live Worker logs:

```bash
npx wrangler tail --env production
npx wrangler tail --env staging
```
