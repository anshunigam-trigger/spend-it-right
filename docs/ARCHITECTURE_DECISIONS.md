# Spend It Right — Architecture Decisions

**Effective stage:** Engineering baseline (Step 1)  
**Date:** 2026-12-31  
**Constraint:** Do not assume unconfigured credentials or external cloud services are live. Prefer a maintainable modular monolith over unnecessary microservices.

---

## Summary of Proposed Target Stack

| Layer | Confirmed Decision | Current Prototype State |
| --- | --- | --- |
| **Frontend** | Next.js App Router + JavaScript (`.js`/`.jsx`, `jsconfig.json`) | Active (`next` 15.5.31, `react` 19.1.1, JavaScript, custom CSS tokens) |
| **Backend / API** | **100% Python FastAPI modular monolith** (all API & domain endpoints in FastAPI; migrate current `app/api/*` out of Next.js) | Legacy prototype Next.js `app/api/*` handlers only; FastAPI backend not yet scaffolded |
| **Database** | **PostgreSQL** with SQLAlchemy 2.x + Alembic migrations | Local JSON files under `data/local/` (`campaigns.json`) |
| **Authentication** | **Clerk** (`@clerk/nextjs` frontend + server-verified Clerk JWT/JWKS in FastAPI) | Not implemented |
| **Object Storage** | **S3-compatible object storage** (R2 / S3 in prod; local dir / MinIO in dev) | Local disk (`data/local/`) |
| **ML Serving** | Versioned in-process Python inference service inside FastAPI | Offline candidate script `ml/train.py` invoked via `execFile` |
| **Agent Orchestration** | Typed Python async orchestrator + vendor-neutral LLM adapter | Deterministic regex parser (`lib/campaigns.js`) + static UI labels |
| **Budget Optimizer** | Deterministic **Google OR-Tools** integer/MILP solver (paise-integer math) | Not implemented |
| **Job Queue** | PostgreSQL-backed background job table (`SKIP LOCKED`) + single worker process | Synchronous HTTP `execFile` (`POST /api/model`) |
| **Deployment** | Vercel (or Node container) for Next.js + containerized FastAPI/worker + managed Postgres | Undeployed local dev/build only |
| **Logging & Monitoring** | Structured JSON logs, `X-Request-ID`, `/healthz`/`/readyz`, DB audit log, optional Sentry/OTel hooks | Default Next.js stdout/stderr only |

---

## 1. Next.js Frontend

- **Decision:** Keep the existing **Next.js App Router (15.5.x) + React 19 + JavaScript (`.js`/`.jsx`, `jsconfig.json`)** strictly as the web frontend UI (and Clerk client/middleware boundary), keeping existing design tokens (`app/brand-refresh.css`, `app/globals.css`) and page structure intact while migrating all `/api/*` endpoints out of Next.js into FastAPI.
- **Reason:** All primary workspace pages (`Overview`, `Campaigns`, `Campaign Detail`, `Plan Studio`, `Creators`, `Trends`, `Model & Data`, `Reports`, `Settings`, `Search`) are implemented in JavaScript per project owner direction, linted, and building cleanly. Moving all API routes out of Next.js avoids split-brain backend logic across Node and Python.
- **Alternatives considered:** Keeping API routes in Next.js Node alongside Python FastAPI, or rewriting frontend in Vite/React SPA.
- **Trade-offs:** Plain JavaScript removes static compile-time TypeScript checks on the frontend, so discipline with runtime input validation, ESLint, and automated API/UI tests is essential while keeping UI iteration fast and direct.

---

## 2. Backend Architecture

- **Decision (Confirmed):** Build **all Backend and API functionality in a single Python 3.11+ FastAPI modular monolith** (`backend/`), owning authentication enforcement, organization/RBAC domain logic, PostgreSQL repositories, ML training/inference, agent orchestration, deterministic optimization, and reporting exports.
- **Reason:** Putting every API endpoint inside one FastAPI codebase removes dual-backend drift between Next.js `app/api/*` and Python, eliminates fragile Node-to-Python `execFile` subprocess calls (`app/api/model/route.js`), shares Pydantic v2 validation schemas across API, agents, and ML, and preserves a clean monolith without microservices overhead.
- **Alternatives considered:**
  1. *Keep Next.js Node API routes + FastAPI only for ML* — splits tenancy/auth/campaign state across two server runtimes.
  2. *Microservices (separate Auth, Campaign, Trend, Intel, Auditor, Optimizer services)* — huge operational, deployment, and distributed-transaction overhead with zero benefit for current team size.
- **Trade-offs:** Requires configuring CORS and verified Clerk Bearer token propagation from the Next.js frontend to the FastAPI backend (`NEXT_PUBLIC_API_BASE_URL` / server proxy) and running two local dev processes (`next dev` + `uvicorn`), cleanly handled by Docker Compose in later steps.

---

## 3. PostgreSQL & Migrations

- **Decision:** Use **PostgreSQL** as the single relational system of record, accessed via **SQLAlchemy 2.x** repositories and version-controlled **Alembic** migrations inside the FastAPI backend. Enforce tenant isolation in every repository query plus optional Postgres Row-Level Security (RLS) as defense-in-depth.
- **Reason:** Multi-tenancy, immutable `campaign_plan_versions`, foreign-key integrity across datasets/models/agent runs/approvals, optimistic concurrency checks, and append-only `audit_logs` require ACID transactions and relational constraints that JSON files cannot provide.
- **Alternatives considered:**
  1. *SQLite* — lacks multi-worker concurrent writes, managed cloud failover, and production SaaS tenancy isolation.
  2. *Prisma / Drizzle in Next.js* — splits schema ownership away from the Python ML/optimizer/worker layer that reads and writes predictions, datasets, and plans.
  3. *MongoDB / document store* — weak relational invariants for immutable approvals, allocations, and financial-grade integer budget sums.
- **Trade-offs:** Requires running PostgreSQL in local dev (via Docker Compose or managed dev DB) and maintaining explicit Alembic migrations; no database server or driver is configured yet.

---

## 4. Authentication Provider

- **Decision (Confirmed):** Use **Clerk** (`@clerk/nextjs` for sign-in, sign-up, session management, and workspace switcher in the Next.js frontend; **JWKS-verified Clerk JWT Bearer authentication** inside the **FastAPI** backend). Keep an explicit **local development demo switch disabled by default in production** (fail-closed when Clerk env vars / JWKS settings are missing).
- **Reason:** Building password hashing, token rotation, email verification, invitations, and session revocation from scratch introduces avoidable security risk (`prompt.md` §12). Clerk provides managed authentication and multi-organization support out of the box while FastAPI verifies every incoming JWT signature, issuer, audience/authorized party, expiration, and organization membership server-side—never trusting browser-supplied `user_id` or `organization_id` headers.
- **Alternatives considered:**
  1. *Auth.js v5 with PostgreSQL adapter* — avoids external vendor lock-in, but requires implementing org invitations, role switching, and email/OAuth verification flows manually.
  2. *Custom FastAPI JWT + bcrypt users table* — high security maintenance burden.
- **Trade-offs:** Introduces a managed dependency on Clerk and requires syncing or mapping Clerk `user_id` / `org_id` / roles (`Owner`, `Admin`, `Manager`, `Viewer`) into our PostgreSQL tenancy model (via Clerk session claims + webhook/upsert sync) so organization isolation works end-to-end. No Clerk credentials are configured yet.

---

## 5. Object Storage

- **Decision:** Store uploaded raw CSV datasets and trained model artifacts (`.joblib`, `.cbm`, evaluation artifacts) in **S3-compatible object storage** (AWS S3 or Cloudflare R2 in production; local filesystem or MinIO behind an abstract `ArtifactStore` interface in development). Store metadata, hashes, schemas, and active pointers in PostgreSQL.
- **Reason:** Serverless/container app instances have ephemeral local filesystems and cannot share `./data/local/` across web and worker nodes. Storing 25 MB CSVs or binary model artifacts in PostgreSQL `BYTEA` bloats DB backups and memory.
- **Alternatives considered:**
  1. *Local disk (`SPEND_IT_RIGHT_DATA_DIR`)* — fails on multi-instance or ephemeral container deploys.
  2. *PostgreSQL large objects / BYTEA* — simplifies infra slightly at very small scale, degrades DB performance as artifacts grow.
- **Trade-offs:** Requires provisioning one bucket and credentials before production deployment; an interface abstraction allows seamless local disk use during development. No bucket or credentials are configured yet.

---

## 6. ML Model Serving

- **Decision:** Serve **Influencer Intel** predictions from an **in-process Python model loader** inside the FastAPI modular monolith, backed by the PostgreSQL `model_versions` registry and object-storage artifact verification (SHA-256 hash + feature-schema check). Cache loaded `Production`-status models in worker memory; never retrain on inference requests and never serve `Candidate` or `Evaluated` models prior to approval.
- **Reason:** Scikit-learn/CatBoost/XGBoost inference on tabular features takes milliseconds in-process. Avoiding a separate Triton/MLflow/SageMaker serving cluster prevents premature microservice complexity while preserving strict version pinning, calibration bounds, and feature-schema safety.
- **Alternatives considered:**
  1. *Subprocess execution per request (`execFile`)* — unacceptable startup latency (seconds per Python import) and fragile JSON stdout parsing.
  2. *Separate MLflow Model Serving / BentoML cluster* — unnecessary ops burden for single-team deployment.
- **Trade-offs:** Model RAM footprint lives inside the FastAPI API process (acceptable for tabular tree models; can split to a dedicated inference replica later without API changes).

---

## 7. Agent Orchestration

- **Decision:** Implement a **typed Python async orchestrator** (`orchestrator/`) coordinating three deterministic/ML-backed agent modules (**Trend Scout**, **Influencer Intel**, **Campaign Auditor**) with Pydantic v2 I/O contracts, persisted `agent_runs` rows in PostgreSQL, and a thin vendor-neutral `LLMProvider` interface (`LLM_PROVIDER`, `LLM_API_KEY`, `LLM_MODEL` from env) used strictly for goal parsing, command translation, and fact-grounded explanation—never numeric invention. Graceful fallback to manual/deterministic brief editing when no LLM key is configured.
- **Reason:** Keeps orchestration debuggable, deterministic, and unit-testable without heavyweight framework magic, and satisfies the requirement that an LLM never fabricates engagement, reach, or allocation math.
- **Alternatives considered:**
  1. *LangGraph / CrewAI / AutoGen* — adds complex runtime abstractions, dependency churn, and opaque control flow when our workflow is a structured DAG (`Parse Brief → [Trend Scout || Influencer Intel || Campaign Auditor] → Resolve Disagreements → Deterministic Optimizer → Explain`).
  2. *Prompt-only LLM agent* — explicitly violates challenge rules and product integrity.
- **Trade-offs:** We write ~200 lines of clean Python DAG coordination and structured-output retry logic ourselves, gaining complete control over timeouts, partial failures, caching by `(dataset_version, model_version)`, and disagreement rules.

---

## 8. Budget Optimization

- **Decision:** Implement a **deterministic backend optimizer** using **Google OR-Tools** (CP-SAT / MILP with integer paise currency arithmetic and integer post/deliverable counts), consuming versioned scoring weights (`w_performance`, `w_brand_fit`, `w_trend`, `w_trust`) and explicit campaign constraints (max creator budget share, min/max creators, exclusions, audit review gates). Include clear infeasibility diagnostics and a deterministic comparison against the most-followed-creators baseline under identical budget and assumed prices.
- **Reason:** Portfolio selection with discrete deliverables, budget caps, concentration limits, and creator exclusions is a classic mixed-integer optimization problem. OR-Tools solves typical creator candidate sets (`N <= 500`) deterministically in milliseconds and exposes exact infeasibility when constraints conflict.
- **Alternatives considered:**
  1. *Greedy sorting heuristic* — easy to implement, often misses optimal integer combinations under tight budget/concentration constraints.
  2. *LLM choosing allocations* — non-deterministic, mathematically unreliable, and prohibited by spec.
- **Trade-offs:** Adds the `ortools` Python dependency; should be wrapped behind a pure-Python solver interface with deterministic greedy/DP verification in tests.

---

## 9. Job Queues

- **Decision:** Use a **PostgreSQL-backed background job table** (`background_jobs` polled via `SELECT ... FOR UPDATE SKIP LOCKED`) executed by a single Python worker entrypoint in the same backend codebase, handling CSV imports, model training/evaluation, and multi-agent plan runs asynchronously.
- **Reason:** Eliminates synchronous HTTP timeouts (such as the current 120s `POST /api/model` shell call), provides durable `pending / running / succeeded / failed / cancelled` job tracking in PostgreSQL, and **avoids introducing Redis/RabbitMQ/Celery** infrastructure until throughput warrants it.
- **Alternatives considered:**
  1. *Celery + Redis / RQ / ARQ* — requires provisioning and securing a separate Redis broker in dev and prod.
  2. *In-process `BackgroundTasks` in FastAPI* — loses job state on container restart and shares CPU with HTTP handlers.
- **Trade-offs:** Polling interval introduces minor (~0.5–1s) dispatch latency for async jobs, negligible for multi-second imports, model training, and agent pipelines; migrating the worker trigger to Redis later requires no schema change for clients.

---

## 10. Deployment Topology

- **Decision:** Document a minimal two-component production topology (plus managed Postgres & S3/R2):
  1. **Next.js frontend** hosted on Vercel (or Node container).
  2. **FastAPI modular monolith + background worker** hosted as containers on Render / Fly.io / Railway, backed by **managed PostgreSQL** and **S3/R2 object storage**.
  3. **Docker Compose** (`frontend`, `backend`, `worker`, `postgres`) for reproducible local full-stack development.
- **Reason:** Next.js serverless functions cannot host stateful Python ML workers or long-running training jobs cleanly, while a single container platform for FastAPI + worker + managed Postgres avoids Kubernetes complexity.
- **Alternatives considered:** Vercel-only serverless Python functions (hits memory/package/timeout limits with `scikit-learn`/`ortools`); Kubernetes cluster (excessive ops overhead).
- **Trade-offs:** Requires configuring CORS, private/authenticated backend URL, and two deploy targets. No deployment host, Docker config, or cloud account is provisioned yet.

---

## 11. Logging and Monitoring

- **Decision:** Standardize **structured JSON logs** across Next.js and FastAPI with propagated `X-Request-ID` correlation IDs, unauthenticated `/healthz` (liveness) and DB-checked `/readyz` (readiness) endpoints that reveal zero secrets, PostgreSQL `audit_logs` for business/governance actions, and env-configurable optional error/trace hooks (e.g., Sentry DSN / OpenTelemetry endpoint).
- **Reason:** Enables diagnosing API failures, worker crashes, and LLM/ML timeouts across frontend-to-backend boundaries without leaking PII, tokens, or raw uploaded payloads.
- **Alternatives considered:** Self-hosted ELK/Grafana stack from day one (too heavy); plain `console.log` text strings (hard to correlate across requests and workers).
- **Trade-offs:** Requires discipline to pass correlation IDs through BFF proxy calls and redact sensitive fields in logger formatters.

---

## Confirmed Decisions & Remaining Items Before Step 2+

### Confirmed by Project Owner
- **Backend / API:** All backend and API endpoints will be implemented in **Python FastAPI**.
- **Authentication:** **Clerk** (`@clerk/nextjs` + FastAPI JWT/JWKS verification).

### Remaining Decisions Requiring Human Sign-Off
1. **Approval dual-control policy:** Allow single `Manager`/`Owner` self-approval for small brand teams vs. require a different user (`Owner`/`Admin`) to approve plans submitted by a `Manager`.
2. **Key storage for `org_hmac_secret`:** Dedicated secret manager / KMS vs. encrypted organization secret column in PostgreSQL (needed by Step 4/8).
3. **First approved public dataset & historical simulation date:** Select and legally approve the initial public creator-post dataset (e.g., Meta Content Library via approved access, Kim et al. WWW 2020 upon author terms review, or another verified public CC/open-license post dataset) before Step 8/10.
4. **LLM provider choice:** Select preferred provider (`Gemini`, `OpenAI`, or `Anthropic`) and supply server-side env credentials when ready to wire Step 15–16 NLU and Baseline 2 evaluation.
