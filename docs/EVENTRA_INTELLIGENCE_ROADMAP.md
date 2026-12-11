# Eventra 3.1+ — Eventra Intelligence Architecture & Product Roadmap

**Document Status:** Proposed Architecture (`feat/eventra-v3.1-intelligence`)  
**Baseline Release Preserved:** `main` / tag `v3.0.0` (Velvet Noir — Stable Incubyte TDD Assessment Submission)  
**Target Design Language:** Eventra *Velvet Noir* (`#151218` Velvet Black, `#512B40` Deep Bordeaux, `#D7B98E` Champagne Gold, `#F6F1EA` Warm Ivory, `#35232E` Smoked Plum; `Bodoni Moda` · `Manrope` · `Inter`)  

> **Isolation Commitment:** Experimental AI and collaborative capabilities described in this document reside exclusively on `feat/eventra-v3.1-intelligence` and future feature branches. The stable Incubyte assessment baseline (`main` / `v3.0.0`) remains independent, strictly deterministic, and free of unverified AI features.

---

## 1. Existing Infrastructure & Platform Evaluation

Before introducing AI features, the deployed Cloudflare stack (`v3.0.0`) was evaluated for capabilities, runtime limits, and zero-unexpected-cost safeguards:

| Layer | Current Production Footprint (`v3.0.0`) | Verified Platform Limits & Constraints | Architectural Implication for v3.1+ |
|---|---|---|---|
| **Runtime & API** | Express.js 5 monolith via `cloudflare:node` (`httpServerHandler`) on Cloudflare Workers (`nodejs_compat`) | Free Plan: 10ms CPU/request (Paid `$5/mo`: up to 30s default / 5m configurable); bindings via `cloudflare:workers` `env` | LLM & embedding inference runs remotely on Cloudflare GPU infrastructure via `env.AI`, consuming negligible Worker CPU while awaiting I/O (`await`), provided prompt assembly stays lightweight. |
| **Database (`D1`)** | `eventra-production-db` (`df624e8b`, APAC, `5` tables, `94.2 kB`, `~391` rows read / `~138` rows written per 24h) | Workers Free: `5M` rows read/day, `100k` rows written/day, `5 GB`, `10` DBs. Paid: `25B` reads/mo, `50M` writes/mo | Core booking invariants (`0001`–`0005`) remain untouched in D1. Intelligence metadata (`v3.1` tables) fits easily inside Free D1 write/read limits if rate-limited & cached. |
| **Workers AI** | Available via Wrangler `ai` binding (`wrangler` OAuth includes `ai:write`) | **10,000 Neurons/day free** (resets `00:00 UTC`) across both Free & Paid plans; Paid overage `$0.011 / 1,000 Neurons` | Must treat `10,000 Neurons/day` as a strict daily budget on Free tier, enforce per-user quotas in D1, route through AI Gateway caching, and always provide deterministic SQL search fallback when quota is exhausted. |
| **Cloudflare Vectorize** | Not provisioned | **Paid Plan only** (requires Workers Paid `$5/mo`; `50M` queried dims & `10M` stored dims included) | **Dual-mode retriever:** On Workers Free (`$0/mo`), perform SQLite D1 metadata filtering + compact normalized JSON embeddings stored in D1 (viable cleanly for `≤ 2,000` active events) + optional `@cf/baai/bge-reranker-base`; enable `VECTORIZE` index binding behind an interface once Paid is authorized. |
| **Cloudflare AI Gateway** | Not provisioned | Core features (caching, analytics, rate limiting, DLP) are **free on all plans** (100k logs on Free / 10M on Paid) | Route all `env.AI.run()` calls through a dedicated AI Gateway (`eventra-intelligence-gw`) for zero-markup semantic caching, request telemetry, and rate caps. |
| **Authentication & Security** | HTTP-only `SameSite=Lax` JWT cookies (`PBKDF2` 100k), `requireAuth`, `requireAdmin`, `X-Requested-With` CSRF + `Origin` checks, `no-store` | Strict OWASP + single-origin SPA rules | Every `/api/intelligence/*` endpoint inherits `requireAuth`, CSRF/Origin validation, Zod input schemas, and `Cache-Control: no-store`. Never expose AI endpoints unauthenticated. |

---

## 2. Core v3.1 Capabilities & Extension Modules

### 2.1 Core v3.1 Feature Set (Phase 1 Implementation Target)

#### A. Eventra Concierge (Natural-Language Experience Discovery)
An authenticated natural-language discovery assistant integrated cleanly into **The Experience Edit** (`/events`) that converts conversational queries into grounded recommendations strictly backed by live D1 inventory.

- **Functional Requirements:**
  - Parse natural-language prompts (e.g., *"Acoustic concert in Mumbai this December under ₹2,000 for 2 guests"*) into structured filter constraints: `q`, `category`, `venueKeyword`, `startDate`, `endDate`, `maxPriceMinor`, `minSeatsRequired`, and optional `moodTags`.
  - Execute real D1 queries (`deleted_at IS NULL AND starts_at > now AND available_seats >= minSeatsRequired`) so **zero invented events, prices, or seat counts** can ever appear.
  - Render recommended events using existing Velvet Noir `<EventCard>` / editorial cards with a concise rationale pill explaining why each real event matched, plus a one-click **"Apply to Experience Finder"** link updating `/events?...` URL parameters.
  - Provide deterministic regex/rule-based fallback parsing if Workers AI is unavailable, timed out, or hits its daily Neuron budget.

#### B. Experience DNA (Privacy-First Preference Profile)
An opt-in, inspectable, and fully revocable preference profile that explains why Eventra highlights specific experiences.

- **Functional Requirements:**
  - Disabled by default until explicit user opt-in inside **The Personal Space** (`/profile`) or Concierge onboarding (`consentGiven = true`).
  - Stores only aggregate affinity weights across the 7 supported Eventra categories, preferred cities/venues, budget bands, and explicit mood tags—**never** raw conversation history or third-party tracking data.
  - Every personalized recommendation must attach an explainability reason (e.g., *"Matches your Concert affinity & ₹1,500 budget ceiling"*).
  - Supports instant **Inspect**, **Edit Weights**, **Pause Tracking**, and **Delete Experience DNA** (`DELETE /api/intelligence/dna`), wiping D1 preference rows immediately.

#### C. Experience Lens (Mood-Driven Discovery)
Editorial mood navigation seamlessly embedded beneath the Experience Finder in `/events`, bridging emotional curation with strict relational categories.

- **Supported Initial Lenses (Mapped deterministically + semantically to Eventra disciplines):**
  1. **Intimate & Acoustic** (`CONCERT`, `THEATRE`) — candlelit halls, chamber sets, drama.
  2. **Deep-Dive Craft** (`CONFERENCE`, `WORKSHOP`) — systems architecture, hands-on engineering studios.
  3. **High-Energy Electric** (`SPORTS`, `FESTIVAL`, `CONCERT`) — stadium floodlights, crowd energy.
  4. **Culture & Culinary** (`FESTIVAL`, `THEATRE`, `OTHER`) — craft markets, exhibitions, cultural feasts.
  5. **Spontaneous Tonight / Soon** (soonest `startsAt` with `availableSeats > 0`).
- Rendered in **Velvet Noir** using Warm Ivory hairline tabs / Smoked Plum active states and subtle Bodoni Moda italic subheaders—never neon gradients or generic SaaS pills.

---

### 2.2 Future Expansion Extension Points (`v3.2+`)

To avoid speculative code bloat now while preventing future rework, `v3.1` establishes clean architectural seams for six follow-on capabilities:

| Module | Purpose & User Value | Architectural Extension Point (v3.1 Prep) | Non-Goal / Safety Guard |
|---|---|---|---|
| **Eventra Circles** | Collaborative group shortlisting, date/budget polls, and shared booking coordination among friends | `circle_groups`, `circle_votes`, `circle_members` referencing `events.id` and `users.id` | Votes/shortlists never lock or hold `events.available_seats`; actual booking still executes atomic `/api/events/:id/book`. |
| **Eventra Pulse** | Live booking velocity & sell-through pacing telemetry inside Admin Studio & Event Details | Scheduled/cached aggregation over `bookings(booked_at, tickets)` vs `events.total_seats` (`pulse_snapshots`) | Must derive strictly from real D1 rows; never fabricate countdown timers or artificial scarcity messages. |
| **Smart Waitlist** | Fair FIFO waitlist queue for sold-out events (`available_seats = 0`) + alternative event suggestions via Concierge | `event_waitlist(id, event_id, user_id, requested_tickets, status, notified_at)` | Does not alter atomic booking/cancellation triggers in `0004`; seat releases notify waitlist FIFO or redirect to available alternatives without bypassing seat capacity checks. |
| **Experience Timeline** | Conflict-aware personal itinerary spanning upcoming confirmed bookings + bookmarked Circle events | Client + read-only `/api/bookings/me` merge with optional saved bookmarks (`saved_experiences`) & venue-time overlap detection | Read-only view; preserves all booking immutability rules. |
| **Experience Passport** | Commemorative digital archive for past attended events extending `/bookings` Past tab & `TicketPass` | Extends `TicketPass` (`status = 'PAST_ATTENDED'`) with `@media print` & JSON metadata export | Strictly no fake QR cryptographic claims unless real gate-scanner verification (`qr_tokens`) is implemented separately. |
| **Studio Intelligence** | AI-assisted event copy refinement, mood tagging suggestions, and capacity-addition risk notes in **Eventra Studio** (`/admin`) | `POST /api/admin/intelligence/draft-copy` (`requireAdmin`) populating Experience Builder inputs before human review | Human-in-the-loop required: AI never autonomously writes, publishes, edits price, or deletes events. |

---

## 3. User Journeys (Velvet Noir UX Integration)

### Journey 1 — Conversational Concierge on `/events`
1. Authenticated user clicks **"Ask Concierge"** subtle Champagne/Bordeaux drawer trigger beside the Experience Finder in `/events` (keeping the editorial hero serene by default).
2. User enters *"Weekend workshops or tech talks in Bengaluru under ₹3,000"*.
3. Frontend sends `POST /api/intelligence/concierge` with `X-Requested-With: Eventra`.
4. Backend extracts structured JSON constraints via Workers AI (`@cf/meta/llama-3.1-8b-instruct-fp8`), runs a parameterized D1 query (`starts_at > now`, `ticket_price_minor <= 300000`, `available_seats >= 1`, `category IN ('WORKSHOP', 'CONFERENCE')`), optionally reranks with `@cf/baai/bge-reranker-base`, and returns only verified database events + factual match explanations.
5. Concierge slide-over displays matched `EventCard` summaries cleanly in Smoked Plum / Warm Ivory styling with a **"View in Programme"** button that updates `/events?category=WORKSHOP&maxPrice=3000` (URL-synced!).

### Journey 2 — Experience DNA Opt-In & Revocation
1. On `/profile` (*The Personal Space*), a quiet architectural section **Experience DNA** displays `Disabled (Private by default)`.
2. User toggles opt-in, selects preferred disciplines/moods and optional budget cap, and saves (`PUT /api/intelligence/dna`).
3. Concierge & Experience Lens highlight matching upcoming events with transparent reason chips (`"Aligned with Conference preference · < ₹2,500"`).
4. Clicking **"Reset & Disable DNA"** calls `DELETE /api/intelligence/dna`, immediately purging preference rows from D1 and reverting discovery to unpersonalized chronological order.

### Journey 3 — Experience Lens Mood Switching
1. On `/events`, user taps **"Intimate & Acoustic"** in the horizontal hairline Experience Lens bar.
2. Client updates URL param `?lens=intimate-acoustic`, mapping to validated `CONCERT` + `THEATRE` category filter + matching mood-tagged events without hiding standard category/price/date filters.
3. Active filter chip displays `Lens: Intimate & Acoustic [×]` seamlessly alongside existing dismissible filter chips.

### Journey 4 — Studio Intelligence Assisted Drafting (`/admin/events/new`)
1. Admin fills Event Title, Category, Venue, and rough notes in **Experience Builder**.
2. Admin clicks **"Suggest Editorial Copy & Mood Tags"** (`POST /api/admin/intelligence/draft`).
3. Studio displays a side-by-side Champagne-accented suggestion card; Admin explicitly clicks **"Apply to Description"** (never overwriting unsaved text silently) and sees the Velvet Noir Live Customer Preview update before manually clicking **"Publish event"**.

---

## 4. Technical Architecture

```mermaid
flowchart LR
  UI["React 19 SPA (Velvet Noir)<br/>Concierge Drawer · Lens Bar · DNA Controls · Studio Assist"]
  API["Express.js 5 on Cloudflare Workers<br/>CSRF + Origin + Auth JWT + Zod + D1 Rate Limiter"]
  GW["Cloudflare AI Gateway<br/>Caching · Telemetry · Rate Caps"]
  WAI["Workers AI Binding (env.AI)<br/>llama-3.1-8b-instruct-fp8 · bge-small-en-v1.5 · bge-reranker"]
  D1["Cloudflare D1 (SQLite)<br/>Core (users, events, bookings) + v3.1 Intelligence Tables"]
  FB["Deterministic Rule Engine Fallback<br/>Regex Intent + SQL Filter Ranking"]

  UI -- "Relative /api/intelligence/* (HttpOnly Cookie)" --> API
  API -- "Strict Grounded SQL Query (No Invented Events)" --> D1
  API -- "Prompt-isolated Intent & Rerank" --> GW
  GW --> WAI
  API -. "On Quota Limit / Timeout / Error" .-> FB
  FB --> D1
```

### Key Architectural Boundaries
1. **Strict Grounding (Zero Hallucinations):** The LLM **never** generates event IDs, venues, prices, dates, or seat counts from memory. It emits only a strictly validated Zod JSON filter object (`ConciergeIntentSchema`), which executes a parameterized SQL query against `events`, and optionally generates a short explanation constrained strictly to those returned DB rows.
2. **Modular Domain Separation (`apps/api/src/modules/intelligence/`):** Keeps `auth/`, `events/`, and `bookings/` cleanly decoupled behind existing services (`EventsRepository` / D1 read interfaces).
3. **Pluggable Vector Retriever Interface:**
   - `D1SemanticRetriever` (default for Free Tier: SQL candidate pre-filter -> dot-product over cached normalized 384-dim `bge-small-en-v1.5` float32/int8 vectors in `event_semantic_metadata` or `bge-reranker-base`).
   - `VectorizeRetriever` (drop-in implementation when Workers Paid is active and `env.VECTORIZE` binding is configured).

---

## 5. Database Requirements (`apps/api/migrations/0006+`)

All migrations extend `0001`–`0005` cleanly using SQLite `TEXT` UUIDs, integer paise, UTC ISO-8601 timestamps, `CHECK` constraints, and cascading foreign keys—without altering `events` triggers (`0004`).

```sql
-- 0006_intelligence_preferences.sql
CREATE TABLE IF NOT EXISTS user_experience_dna (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  consent_granted INTEGER NOT NULL DEFAULT 0 CHECK (consent_granted IN (0, 1)),
  preferred_categories_json TEXT NOT NULL DEFAULT '[]',
  preferred_moods_json TEXT NOT NULL DEFAULT '[]',
  preferred_cities_json TEXT NOT NULL DEFAULT '[]',
  max_budget_minor INTEGER CHECK (max_budget_minor IS NULL OR max_budget_minor >= 0),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS intelligence_usage_quotas (
  key TEXT PRIMARY KEY, -- e.g. 'user:<id>:2026-12-11' or 'global:2026-12-11'
  request_count INTEGER NOT NULL DEFAULT 0 CHECK (request_count >= 0),
  estimated_neurons INTEGER NOT NULL DEFAULT 0 CHECK (estimated_neurons >= 0),
  window_date TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

```sql
-- 0007_event_semantic_metadata.sql
CREATE TABLE IF NOT EXISTS event_semantic_metadata (
  event_id TEXT PRIMARY KEY REFERENCES events(id) ON DELETE CASCADE,
  mood_tags_json TEXT NOT NULL DEFAULT '[]',
  audience_notes TEXT,
  embedding_model TEXT,
  embedding_vec_json TEXT, -- compact 384-d quantized vector for Workers Free tier
  content_hash TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

```sql
-- 0008_waitlist_and_circles.sql (v3.2+ readiness)
CREATE TABLE IF NOT EXISTS event_waitlist (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  requested_tickets INTEGER NOT NULL CHECK (requested_tickets >= 1 AND requested_tickets <= 20),
  status TEXT NOT NULL CHECK (status IN ('WAITING', 'NOTIFIED', 'EXPIRED', 'CONVERTED', 'CANCELLED')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(event_id, user_id)
);

CREATE TABLE IF NOT EXISTS saved_experiences (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, event_id)
);
```

---

## 6. API Endpoints Specification (`/api/intelligence/*`)

All endpoints obey Eventra's standard envelope (`{ success: true, data }` / `{ success: false, error: { code, message, details } }`), Zod validation, `requireAuth`, CSRF (`X-Requested-With: Eventra`) + `Origin` checks, and `Cache-Control: no-store`.

| Method | Path | Access | Purpose | Zod / Security Highlights |
|---|---|---|---|---|
| `POST` | `/api/intelligence/concierge` | `Authenticated` | NL query -> grounded event recommendations & structured filter suggestion | Max prompt length `400` chars; strips control chars; per-user D1 rate cap (`20 req/day` Free tier) |
| `GET` | `/api/intelligence/lenses` | `Authenticated` | Lists supported Experience Lenses & counts of matching upcoming events | Pure D1 aggregate query (`0` AI tokens consumed) |
| `GET` | `/api/intelligence/dna` | `Authenticated` | Fetch current user's Experience DNA (`consent_granted`, preferences) | Owner-only (`req.user.id`); returns empty default if opted out |
| `PUT` | `/api/intelligence/dna` | `Authenticated` | Opt-in or update explicit preferences & budget ceiling | Explicit `consentGranted: boolean`; rejects invalid categories/negative budgets |
| `DELETE` | `/api/intelligence/dna` | `Authenticated` | Immediately delete stored Experience DNA & revoke personalization consent | Owner-only hard delete (`200 OK`) |
| `POST` | `/api/admin/intelligence/draft` | `ADMIN` (`requireAdmin`) | Generate editorial description & mood-tag suggestions for Studio forms | Returns draft only; does not persist until Admin submits `POST/PUT /api/events` |
| `GET` | `/api/admin/intelligence/pulse` | `ADMIN` (`requireAdmin`) | Real D1 booking velocity & low-inventory advisories for Eventra Studio | Read-only D1 telemetry; zero external LLM calls required |
| *(v3.2)* | `/api/events/:id/waitlist` | `Authenticated` | `POST` join / `DELETE` leave waitlist on sold-out upcoming events | Rejects if `available_seats > 0` or `starts_at <= now` |

---

## 7. AI Integration Strategy

1. **Primary Models (Cloudflare Workers AI):**
   - **Intent Extraction & Concierge JSON Response:** `@cf/meta/llama-3.1-8b-instruct-fp8` (`~13,778` input / `~26,128` output neurons per 1M tokens — `~45%–65%` fewer neurons than full bf16 `llama-3.1-8b-instruct`). Strict JSON Schema / structured output mode.
   - **Semantic Similarity (Indexing Events on Create/Update):** `@cf/baai/bge-small-en-v1.5` (384 dimensions, `~1,841` input neurons per 1M tokens — practically negligible cost!).
   - **Query-Time Reranking (Optional Pass):** `@cf/baai/bge-reranker-base` (`~283` neurons per 1M tokens) over top `25` D1 SQL candidates.
2. **Timeout & Fallback Chain:**
   - Bound every Workers AI inference call with an `AbortSignal.timeout(4_500)` + AI Gateway cache key.
   - If `env.AI` is unbound (e.g., local test sandbox), times out, fails schema validation, or daily global Neuron budget reaches `8,500 / 10,000`, automatically degrade to **`DeterministicConciergeEngine`** (keyword, INR currency extraction, city matching, and date-phrase parsing directly into `/api/events/search` SQL) and return `meta.mode = "deterministic-fallback"` transparently to the UI.
3. **Sync Lifecycle:** Event embeddings & mood metadata compute asynchronously/idempotently via `content_hash` comparison only when an Admin creates or updates an event (`POST /api/events`, `PUT /api/events/:id`)—never redundantly per visitor page load!

---

## 8. Security & Privacy Considerations

### Security Controls
- **Prompt Injection Defense:** Wrap untrusted user queries strictly inside delimited user messages; use system prompts enforcing schema-only output (`additionalProperties: false`); never pass raw SQL or arbitrary column names returned by an LLM into D1—always validate extracted filters through `eventSearchSchema` (Zod) + parameterized SQL bindings (`?1`, `?2`).
- **Response Verification Guardrail:** Filter every recommended event ID against the real SQL result set (`allowedIds.has(id)`) before returning API JSON so fabricated IDs or cross-deleted events are impossible.
- **No Unbounded AI Cost Abuse:** Per-user sliding/daily D1 counter in `intelligence_usage_quotas` (`max 20 AI concierge queries/user/day`, `max 30 admin draft assists/day`) **before** calling `env.AI.run()`, returning clean `429 RATE_LIMITED` (while allowing direct deterministic search without penalty).

### Privacy Requirements (Data Minimization & Consent)
- **Zero PII in Prompts:** Never transmit `user.id`, `name`, `email`, `passwordHash`, `bookingReference`, IP address, or session cookies to any LLM or AI Gateway log. Prompts carry only anonymized query text, optional opt-in category/mood hints, and public upcoming event metadata (`id`, `name`, `category`, `venue`, `startsAt`, `ticketPriceMinor`, `availableSeats`).
- **Explicit Opt-In for Experience DNA:** Personalization defaults to OFF (`consent_granted = 0`). Users must explicitly opt in and can delete all stored Experience DNA with one click (`DELETE /api/intelligence/dna`).
- **Transparent Provenance:** UI labels AI-generated Concierge summaries clearly (*"Curated by Eventra Concierge · Verified against live seat inventory"*) and distinguishes deterministic fallback results when quota/offline mode is active.

---

## 9. Operating Cost Estimates

| Component | Usage Assumption (Staging / Small-Scale Launch) | Cloudflare Free Plan Cost | Workers Paid Plan (`$5/mo` base) |
|---|---|---|---|
| **Cloudflare Workers + Assets** | `~50k` monthly requests, edge static WebP delivery | `$0 / month` | Included in `$5 / mo` (`10M` requests) |
| **Cloudflare D1** | `< 50 MB` storage, `< 100k` reads/day, `< 5k` writes/day | `$0 / month` (`5M` reads/day free) | Included in `$5 / mo` (`25B` reads/mo) |
| **Workers AI (`llama-3.1-8b-instruct-fp8` + `bge-small`)** | Concierge query (`~600` in + `~180` out tokens ≈ `13` Neurons/query). Even **`500` Concierge queries/day = `~6,500` Neurons/day** | **`$0 / month`** (stays inside **`10,000 Neurons/day`** free allowance with daily cap) | `$0` up to `10,000 Neurons/day`; overages **`$0.011 / 1,000 Neurons`** (`~10k` extra queries ≈ `$1.43`) |
| **AI Gateway** | Prompt/response caching (`~30%–45%` hit rate), DLP, analytics | **`$0 / month`** (`100k` total logs free) | Included (`10M` logs/gateway) |
| **Cloudflare Vectorize** *(Optional Upgrade)* | Not needed below `2,000` events (D1 + SQL filter suffices on Free); required only for large cross-region vector scale | N/A (Disabled on Free; `D1SemanticRetriever` active) | Included in `$5 / mo` (`10M` stored / `50M` queried dims) |

---

## 10. Implementation Dependencies & Phased Rollout

1. **Prerequisites Before v3.1 Coding:**
   - Provision `eventra-intelligence-gw` AI Gateway and add `ai: { binding: "AI" }` to `wrangler.jsonc` (`staging` & `production`).
   - Add mockable `AiService` port in `apps/api/src/modules/intelligence/` so Vitest runs offline with zero Cloudflare token requirement.
2. **Rollout Sequence (Strict TDD):**
   - **Sprint 1 (`0006` + `0007` + Deterministic Concierge + Experience Lens):** D1 schema + Zod contracts + SQL mood lenses + deterministic NL parser + Velvet Noir `/events` Lens bar + Concierge drawer UI. Zero external AI billing risk.
   - **Sprint 2 (Workers AI + AI Gateway + Experience DNA):** Enable `env.AI` gated by `intelligence_usage_quotas` (`8,500` Neuron soft daily circuit breaker), add `/profile` Experience DNA controls + explainability pills.
   - **Sprint 3 (Admin Studio Intelligence):** Add `POST /api/admin/intelligence/draft` & `/admin/intelligence/pulse` inside Eventra Studio.
   - **Sprint 4 (`v3.2` — Waitlist & Circles):** Add `0008` tables & Smart Waitlist / Timeline / Passport extensions.

---

## 11. Acceptance Criteria & Testing Strategy

### Mandatory Acceptance Criteria
- [ ] **Incubyte Regression Zero-Impact:** All `v3.0.0` booking, cancellation, D1 trigger invariants, RBAC, and concurrency tests continue passing `100%` unchanged.
- [ ] **Strict Grounding:** Concierge returns `0` fabricated event IDs, never shows soft-deleted or past events, and reflects live `availableSeats` accurately.
- [ ] **Resilient Degradation:** When `env.AI` fails, times out (`> 4.5s`), or exceeds daily Neuron quota, `/api/intelligence/concierge` returns `200 OK` with deterministic SQL results (`meta.mode = "deterministic-fallback"`).
- [ ] **Privacy & Opt-Out:** Unconsented users have zero preference tracking rows created; `DELETE /api/intelligence/dna` removes all stored preferences atomically.
- [ ] **Prompt Injection Safety:** Adversarial prompt payloads attempting SQL manipulation, role override, or cross-user leakage pass through Zod schemas cleanly without error `500` or data leak.
- [ ] **Velvet Noir Consistency & Accessibility:** New Concierge drawer, Experience Lens bar, and DNA controls meet WCAG 2.2 AA (`4.5:1`+ text contrast, keyboard Escape/Tab focus, `0` horizontal overflow at `320px`–`1920px`).

### Testing Strategy
- **Unit & Integration Tests (`@eventra/api` in `workerd` + local D1):**
  - Mock `env.AI.run()` to verify valid JSON extraction, invalid JSON schema fallback, timeout fallback, daily quota `8,500` Neuron circuit breaker fallback, and SQL ID allow-list filtering.
  - Assert zero PII fields (`email`, `passwordHash`, `bookingReference`) appear in captured `env.AI.run()` payloads.
  - Adversarial prompt-injection integration test cases on `/api/intelligence/concierge`.
- **Frontend Tests (`@eventra/web` + RTL):**
  - Concierge drawer submission, loading skeleton, deterministic fallback notice, empty-result recovery, URL-synced Experience Lens toggles, and Experience DNA opt-in / wipe confirmation dialogs.
- **End-to-End (`e2e/eventra.spec.ts`):**
  - Extend staging Playwright flow to cover Experience Lens mood selection -> Concierge URL filter handoff -> Experience DNA toggle & deletion across mobile (`390px`) and desktop (`1280px`).
