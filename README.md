# Spend It Right

Spend It Right is a creator campaign planning workspace. The current local release supports campaign drafts and revision history, provenance-gated CSV import, anonymized creator profiles, historical hashtag observations, candidate-model training/evaluation, and local decision exports. It does not claim trained predictions, forecast trends, or optimized creator allocations are deployed.

## Run locally

Requirements: Node.js 20.9 or later and npm.

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Manual campaign entry works without an LLM key. Set `SPEND_IT_RIGHT_DATA_DIR` to choose a local writable directory; the default is `./data/local`.

Optional model training requires Python 3.11 or later. Install dependencies with `python -m pip install -r ml/requirements.txt`. Import a dataset only after reviewing its access and reuse terms. The local training action runs the chronological baseline comparison from `ml/train.py`; reports remain candidates requiring human review and are not served as predictions.

## Commands

```bash
npm run dev
npm run lint
npm test
npm run build
npm start
```

FastAPI backend & tests (using `.venv`):

```bash
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --port 8000
.\.venv\Scripts\python.exe -m pytest backend/tests -v
```

## Current architecture and limits

- Next.js App Router and JavaScript (`.js` / `.jsx`).
- Campaign records and version snapshots are stored in local JSON files. The campaign list supports search, filtering, duplicate/archive actions; details support typed/keyword revisions, undo/compare, and CSV/JSON exports.
- CSV import requires source URL, license/terms, and a user permission statement. It rejects direct identity columns and pseudonymizes creator/post IDs before storage.
- Creator profiles and historical topic windows use observed imported values. They do not forecast next-post outcomes or trends.
- A local scikit-learn training/evaluation action is available after authorized data import. It uses a chronological split, recent-average baseline, and validation-calibrated intervals. Its saved report is a candidate requiring review and is not connected to campaign inference or allocation.
- Local JSON storage does not support concurrent workers, authentication, authorization, tenant isolation, encryption/backup management, or production data guarantees.
- Secure authentication, PostgreSQL, FastAPI, approval permissions, trend forecasting, portfolio optimizer, inference serving, PDF reports, and organization administration are not implemented.

See [architecture](docs/architecture.md) and [implementation plan](docs/implementation-plan.md) for current status and the planned service boundaries.

## Environment

`.env.example` contains safe placeholders. No key is required for the current workflow. Do not put secrets in browser code or commit local environment files.

## Data, models, and deployment

No dataset is bundled. Dataset source research and the import schema are documented in [data provenance](docs/data-provenance.md) and [data/README.md](data/README.md). The model status and evaluation contract are in [the model card](docs/model-card.md). Dataset records and trained model artifacts remain local and Git-ignored.

Deployment is not configured. Do not deploy this local JSON store or use it for shared workspace data.

Campaigns can be searched, filtered, duplicated, archived, revised, compared, and exported. Creator and trend pages show imported historical observations only. Plan Studio opens saved campaign workspaces and reports the evidence gates. Decision reports export campaign records and versions as JSON or CSV; PDF generation is not implemented.
