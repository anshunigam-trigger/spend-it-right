# Spend It Right — Baseline Assessment

**Assessment date:** 2026-12-31  
**Workspace:** `c:\Hackthons\Encode`  
**Purpose:** Record the verified engineering state of the repository before Step 2+ architectural changes (authentication, PostgreSQL migration, ML serving, agents, and optimizer).

---

## 1. Specification & Audit Document Inventory

Verified Markdown files present in the workspace:
- Root: [prompt.md](../prompt.md), [README.md](../README.md)
- `data/`: [data/README.md](../data/README.md)
- `docs/`:
  - [docs/PRODUCT_AUDIT.md](./PRODUCT_AUDIT.md)
  - [docs/MISSING_FUNCTIONALITY.md](./MISSING_FUNCTIONALITY.md)
  - [docs/TECHNICAL_RISKS.md](./TECHNICAL_RISKS.md)
  - [docs/FEATURE_STATUS.md](./FEATURE_STATUS.md)
  - [docs/master_checklist.md](./master_checklist.md)
  - [docs/architecture.md](./architecture.md)
  - [docs/implementation-plan.md](./implementation-plan.md)
  - [docs/api-contracts.md](./api-contracts.md)
  - [docs/data-provenance.md](./data-provenance.md)
  - [docs/model-card.md](./model-card.md)
  - [docs/decisions/0001-local-json-prototype-store.md](./decisions/0001-local-json-prototype-store.md)
  - [docs/decisions/0002-evidence-gated-product-outputs.md](./decisions/0002-evidence-gated-product-outputs.md)

**Discrepancy noted:** `docs/master_checklist.md` lists `application_pages_and_functionalities.md` as created, and references `docs/MASTER_CHECKLIST.md` in uppercase; `application_pages_and_functionalities.md` is **not present** anywhere in `c:\Hackthons\Encode`, and the checklist resides at lowercase `docs/master_checklist.md`.

---

## 2. Git Repository State

- **Before Step 1 inspection:** No `.git` directory existed in `c:\Hackthons\Encode` (only `git.exe` v`2.50.1.windows.1` installed on the host).
- **Initialized during Step 1:** Created a local Git repository on branch `main` (`git init -b main`), configured with `.gitignore` excluding `node_modules/`, `.next/`, `*.tsbuildinfo`, `out/`, `coverage/`, `*.log`, `.env`, `.env.*` (except `!.env.example`), `data/local/`, `__pycache__/`, `.pytest_cache/`, and `.venv/`.
- **Remote:** None configured (`origin` remote not yet attached).
- **Commit policy:** All existing local prototype data (`data/local/campaigns.json`) remains Git-ignored and backed up outside the repository before committing the Step 1 baseline.

---

## 3. Architecture Inventory

### Frontend Architecture
- **Framework:** Next.js `15.5.31` (App Router), React `19.1.1`, TypeScript `5.8.3` (`strict: true` in [tsconfig.json](../tsconfig.json)).
- **Styling:** Custom CSS design system in [app/globals.css](../app/globals.css), [app/brand-refresh.css](../app/brand-refresh.css), and route-scoped CSS files (no Tailwind CSS or shadcn/ui installed).
- **Shared shell & components (`components/`):** [WorkspaceSidebar.tsx](../components/WorkspaceSidebar.tsx) (mounted in [app/layout.tsx](../app/layout.tsx)), [GlobalSearch.tsx](../components/GlobalSearch.tsx), and [CreatorHeroArt.tsx](../components/CreatorHeroArt.tsx).
- **Pages (`app/`):**
  - `/` ([app/page.tsx](../app/page.tsx)) — Overview + campaign brief/INR budget creation form.
  - `/campaigns` ([app/campaigns/page.tsx](../app/campaigns/page.tsx), [CampaignsList.tsx](../app/campaigns/CampaignsList.tsx)) — Status tabs, text search, duplicate/archive/restore actions.
  - `/campaigns/[id]` ([app/campaigns/[id]/page.tsx](../app/campaigns/%5Bid%5D/page.tsx), [CampaignDetailClient.tsx](../app/campaigns/%5Bid%5D/CampaignDetailClient.tsx)) — Brief/field editor, deterministic keyword revision, undo, restore, version comparison, client CSV/JSON export, and intentionally blocked plan/approval controls.
  - `/plan-studio` ([app/plan-studio/page.tsx](../app/plan-studio/page.tsx)) — Evidence/capability gate status and campaign list launcher.
  - `/creators` ([app/creators/page.tsx](../app/creators/page.tsx)) and `/creators/[id]` ([app/creators/[id]/page.tsx](../app/creators/%5Bid%5D/page.tsx)) — Anonymized creator summaries, observed posts, and neutral `>5×` median outlier review notice.
  - `/trends` ([app/trends/page.tsx](../app/trends/page.tsx)) — Historical 30-day hashtag window comparison (no forecasting).
  - `/data` ([app/data/page.tsx](../app/data/page.tsx), [DataWorkspace.tsx](../app/data/DataWorkspace.tsx)) — Provenance-gated CSV import/deletion and local model training trigger.
  - `/reports` ([app/reports/page.tsx](../app/reports/page.tsx)) — Campaign JSON/CSV export launcher (no PDF).
  - `/search` ([app/search/page.tsx](../app/search/page.tsx)) — Local substring search across campaigns and observed creators.
  - `/settings` ([app/settings/page.tsx](../app/settings/page.tsx)) — Read-only workspace/integration status display.

### Backend & API Routes (`app/api/` — Next.js `nodejs` runtime)
- `GET/POST /api/campaigns` ([app/api/campaigns/route.ts](../app/api/campaigns/route.ts))
- `GET/PATCH /api/campaigns/[id]` ([app/api/campaigns/[id]/route.ts](../app/api/campaigns/%5Bid%5D/route.ts))
- `GET /api/creators` ([app/api/creators/route.ts](../app/api/creators/route.ts))
- `GET /api/creators/[id]` ([app/api/creators/[id]/route.ts](../app/api/creators/%5Bid%5D/route.ts))
- `GET/POST/DELETE /api/data` ([app/api/data/route.ts](../app/api/data/route.ts))
- `GET/POST /api/model` ([app/api/model/route.ts](../app/api/model/route.ts))
- `GET /api/reports/[id]` ([app/api/reports/[id]/route.ts](../app/api/reports/%5Bid%5D/route.ts))
- `GET /api/trends` ([app/api/trends/route.ts](../app/api/trends/route.ts))
- **Security boundary:** Zero authentication, session handling, tenant isolation, RBAC, CSRF protection, rate limiting, or audit log table exist yet.

### Persistence Implementation (`lib/`)
- [lib/campaigns.ts](../lib/campaigns.ts) — Local JSON persistence (`campaigns.json` under `SPEND_IT_RIGHT_DATA_DIR ?? ./data/local`), serialized in-process with temp-file atomic rename. Currently stores 1 draft campaign (`48173c82-7cb3-46eb-8480-cec77f7b662e`).
- [lib/dataset.ts](../lib/dataset.ts) — CSV parsing, PII column rejection, SHA-256 pseudonymization with per-import random UUID salt, `dataset.json` + `posts.json` storage, in-memory creator & 30-day trend aggregations. No dataset is currently imported.
- [lib/model.ts](../lib/model.ts) — Reads `models/model-report.json` if present (`null` currently).
- [lib/validation.ts](../lib/validation.ts) — Brief length (`12..2000`) and INR budget (`1..1,000,000,000`) validation.
- **Database status:** No PostgreSQL driver, ORM, or migration tooling exists.

### ML Scripts & Python Environment (`ml/`)
- [ml/train.py](../ml/train.py) — Chronological 70/15/15 split using strictly prior-post features (`FEATURES` of length 9), `RandomForestRegressor` trained separately on `log1p(likes)` and `log1p(comments)`, compared against `prior_likes_mean_3` / `prior_comments_mean_3` recent-average baseline, plus 80% validation-residual interval calibration. Refuses `demoData: true`. Not connected to any inference endpoint, lacks LLM baseline (Baseline 2), lacks portfolio backtest vs. most-followed baseline, and has not been trained on real data.
- **Dependency version mismatch identified:** [ml/requirements.txt](../ml/requirements.txt) specifies `joblib==1.6.0`, `numpy==2.3.5`, `scikit-learn==1.10.0`, while the local Python `3.13.7` environment has `joblib==1.5.3`, `numpy==2.3.5`, and `scikit-learn==1.8.0` installed (and `scikit-learn==1.10.0` is not a valid PyPI release).

### Existing Agent Logic
- **Campaign Orchestrator / NLU:** Deterministic regex/keyword parser in `createCampaign()` and `interpretRevision()` inside [lib/campaigns.ts](../lib/campaigns.ts). No LLM SDK or API integration exists.
- **Trend Scout:** Descriptive 30-day hashtag counts only (`getTrendSnapshot()`); no temporal forecast model.
- **Influencer Intel:** Training script only; no inference serving or relative-to-baseline scoring in plans.
- **Campaign Auditor:** Descriptive `>5×` median outlier count in `getCreator()` only; no brand-suitability classifier or disagreement resolver.
- **Optimizer:** Not implemented.

### Environment & Dependencies
- **Runtime versions verified:** Node.js `v24.6.0`, Python `3.13.7`.
- **Node dependencies ([package.json](../package.json)):** `next` `15.5.31`, `react` `19.1.1`, `react-dom` `19.1.1`; devDeps `@types/node`, `@types/react`, `@types/react-dom`, `eslint` `^9.30.1`, `eslint-config-next` `15.5.31`, `typescript` `^5.8.3`; overrides `postcss` `8.5.23`, `sharp` `0.35.5`.
- **Environment files:** Only [.env.example](../.env.example) exists (`LLM_PROVIDER=`, `LLM_API_KEY=`, `LLM_MODEL=`, `SPEND_IT_RIGHT_DATA_DIR=./data/local`). No `.env` or `.env.local` exists.
- **Deployment configuration:** None configured (no Dockerfile, `docker-compose.yml`, Vercel project config, or cloud manifests).

### Existing Automated Tests & Baseline Verification
- [tests/campaigns.test.mjs](../tests/campaigns.test.mjs) and [tests/dataset.test.mjs](../tests/dataset.test.mjs) test `lib/validation.ts`, `lib/campaigns.ts`, and `lib/dataset.ts` helpers using temp directories. No API route integration tests, DB tests, ML evaluation unit tests, or Playwright browser tests exist yet.
- Verified commands passing on the baseline:
  - `npm.cmd run lint` → exit `0`
  - `npm.cmd run typecheck` → exit `0`
  - `npm.cmd test` → `3/3` passed
  - `python -m py_compile ml/train.py` → exit `0`
  - `npm.cmd run build` → exit `0`
