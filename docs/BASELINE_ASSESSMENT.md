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
- **Initialized & connected during Step 1:** Created a local Git repository on branch `main` (`git init -b main`), configured with `.gitignore` excluding `node_modules/`, `.next/`, `*.tsbuildinfo`, `out/`, `coverage/`, `*.log`, `.env`, `.env.*` (except `!.env.example`), `data/local/`, `__pycache__/`, `.pytest_cache/`, and `.venv/`. Tagged `step-1-baseline` and connected GitHub remote `origin` (`https://github.com/anshunigam-trigger/spend-it-right.git`).
- **Commit policy:** All existing local prototype data (`data/local/campaigns.json`) remains Git-ignored and backed up outside the repository.

---

## 3. Architecture Inventory

### Frontend Architecture
- **Framework:** Next.js `15.5.31` (App Router), React `19.1.1`, JavaScript (`.js`/`.jsx`, configured via [jsconfig.json](../jsconfig.json) after converting from the initial TypeScript prototype per project owner decision).
- **Styling:** Custom CSS design system in [app/globals.css](../app/globals.css), [app/brand-refresh.css](../app/brand-refresh.css), and route-scoped CSS files (no Tailwind CSS or shadcn/ui installed).
- **Shared shell & components (`components/`):** [WorkspaceSidebar.jsx](../components/WorkspaceSidebar.jsx) (mounted in [app/layout.jsx](../app/layout.jsx)), [GlobalSearch.jsx](../components/GlobalSearch.jsx), and [CreatorHeroArt.jsx](../components/CreatorHeroArt.jsx).
- **Pages (`app/`):**
  - `/` ([app/page.jsx](../app/page.jsx)) — Overview + campaign brief/INR budget creation form.
  - `/campaigns` ([app/campaigns/page.jsx](../app/campaigns/page.jsx), [CampaignsList.jsx](../app/campaigns/CampaignsList.jsx)) — Status tabs, text search, duplicate/archive/restore actions.
  - `/campaigns/[id]` ([app/campaigns/[id]/page.jsx](../app/campaigns/%5Bid%5D/page.jsx), [CampaignDetailClient.jsx](../app/campaigns/%5Bid%5D/CampaignDetailClient.jsx)) — Brief/field editor, deterministic keyword revision, undo, restore, version comparison, client CSV/JSON export, and intentionally blocked plan/approval controls.
  - `/plan-studio` ([app/plan-studio/page.jsx](../app/plan-studio/page.jsx)) — Evidence/capability gate status and campaign list launcher.
  - `/creators` ([app/creators/page.jsx](../app/creators/page.jsx)) and `/creators/[id]` ([app/creators/[id]/page.jsx](../app/creators/%5Bid%5D/page.jsx)) — Anonymized creator summaries, observed posts, and neutral `>5×` median outlier review notice.
  - `/trends` ([app/trends/page.jsx](../app/trends/page.jsx)) — Historical 30-day hashtag window comparison (no forecasting).
  - `/data` ([app/data/page.jsx](../app/data/page.jsx), [DataWorkspace.jsx](../app/data/DataWorkspace.jsx)) — Provenance-gated CSV import/deletion and local model training trigger.
  - `/reports` ([app/reports/page.jsx](../app/reports/page.jsx)) — Campaign JSON/CSV export launcher (no PDF).
  - `/search` ([app/search/page.jsx](../app/search/page.jsx)) — Local substring search across campaigns and observed creators.
  - `/settings` ([app/settings/page.jsx](../app/settings/page.jsx)) — Read-only workspace/integration status display.

### Backend & API Routes (`app/api/` — Next.js `nodejs` runtime)
- `GET/POST /api/campaigns` ([app/api/campaigns/route.js](../app/api/campaigns/route.js))
- `GET/PATCH /api/campaigns/[id]` ([app/api/campaigns/[id]/route.js](../app/api/campaigns/%5Bid%5D/route.js))
- `GET /api/creators` ([app/api/creators/route.js](../app/api/creators/route.js))
- `GET /api/creators/[id]` ([app/api/creators/[id]/route.js](../app/api/creators/%5Bid%5D/route.js))
- `GET/POST/DELETE /api/data` ([app/api/data/route.js](../app/api/data/route.js))
- `GET/POST /api/model` ([app/api/model/route.js](../app/api/model/route.js))
- `GET /api/reports/[id]` ([app/api/reports/[id]/route.js](../app/api/reports/%5Bid%5D/route.js))
- `GET /api/trends` ([app/api/trends/route.js](../app/api/trends/route.js))
- **Security boundary:** Zero authentication, session handling, tenant isolation, RBAC, CSRF protection, rate limiting, or audit log table exist yet.

### Persistence Implementation (`lib/`)
- [lib/campaigns.js](../lib/campaigns.js) — Local JSON persistence (`campaigns.json` under `SPEND_IT_RIGHT_DATA_DIR ?? ./data/local`), serialized in-process with temp-file atomic rename. Currently stores 1 draft campaign (`48173c82-7cb3-46eb-8480-cec77f7b662e`).
- [lib/dataset.js](../lib/dataset.js) — CSV parsing, PII column rejection, SHA-256 pseudonymization with per-import random UUID salt, `dataset.json` + `posts.json` storage, in-memory creator & 30-day trend aggregations. No dataset is currently imported.
- [lib/model.js](../lib/model.js) — Reads `models/model-report.json` if present (`null` currently).
- [lib/validation.js](../lib/validation.js) — Brief length (`12..2000`) and INR budget (`1..1,000,000,000`) validation.
- **Database status:** No PostgreSQL driver, ORM, or migration tooling exists.

### ML Scripts & Python Environment (`ml/`)
- [ml/train.py](../ml/train.py) — Chronological 70/15/15 split using strictly prior-post features (`FEATURES` of length 9), `RandomForestRegressor` trained separately on `log1p(likes)` and `log1p(comments)`, compared against `prior_likes_mean_3` / `prior_comments_mean_3` recent-average baseline, plus 80% validation-residual interval calibration. Refuses `demoData: true`. Not connected to any inference endpoint, lacks LLM baseline (Baseline 2), lacks portfolio backtest vs. most-followed baseline, and has not been trained on real data.
- **Dependency environment note:** [ml/requirements.txt](../ml/requirements.txt) pins `joblib==1.6.0`, `numpy==2.3.5`, and `scikit-learn==1.10.0` (all valid PyPI releases). The system global Python `3.13.7` had older `joblib==1.5.3` and `scikit-learn==1.8.0` installed; a project-local `.venv` (ignored by `.gitignore`) matches the exact pinned versions in `ml/requirements.txt`.

### Existing Agent Logic
- **Campaign Orchestrator / NLU:** Deterministic regex/keyword parser in `createCampaign()` and `interpretRevision()` inside [lib/campaigns.js](../lib/campaigns.js). No LLM SDK or API integration exists.
- **Trend Scout:** Descriptive 30-day hashtag counts only (`getTrendSnapshot()`); no temporal forecast model.
- **Influencer Intel:** Training script only; no inference serving or relative-to-baseline scoring in plans.
- **Campaign Auditor:** Descriptive `>5×` median outlier count in `getCreator()` only; no brand-suitability classifier or disagreement resolver.
- **Optimizer:** Not implemented.

### Environment & Dependencies
- **Runtime versions verified:** Node.js `v24.6.0`, Python `3.13.7`.
- **Node dependencies ([package.json](../package.json)):** `next` `15.5.31`, `react` `19.1.1`, `react-dom` `19.1.1`; devDeps `eslint` `^9.30.1`, `eslint-config-next` `15.5.31`; overrides `postcss` `8.5.23`, `sharp` `0.35.5`.
- **Environment files:** Only [.env.example](../.env.example) exists (`LLM_PROVIDER=`, `LLM_API_KEY=`, `LLM_MODEL=`, `SPEND_IT_RIGHT_DATA_DIR=./data/local`). No `.env` or `.env.local` exists.
- **Deployment configuration:** None configured (no Dockerfile, `docker-compose.yml`, Vercel project config, or cloud manifests).

### Existing Automated Tests & Baseline Verification
- [tests/campaigns.test.mjs](../tests/campaigns.test.mjs) and [tests/dataset.test.mjs](../tests/dataset.test.mjs) test `lib/validation.js`, `lib/campaigns.js`, and `lib/dataset.js` helpers using temp directories. No API route integration tests, DB tests, ML evaluation unit tests, or Playwright browser tests exist yet.
- Verified commands passing on the JavaScript baseline:
  - `npm.cmd run lint` → exit `0`
  - `npm.cmd test` → `3/3` passed
  - `python -m py_compile ml/train.py` → exit `0`
  - `npm.cmd run build` → exit `0`
