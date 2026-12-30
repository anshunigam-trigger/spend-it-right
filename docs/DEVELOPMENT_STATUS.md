# Spend It Right — Development Status

**Last updated:** 2026-12-31  
**Current phase:** Step 1 — Policies, Architecture Decisions, Data Backup, and Engineering Baseline (per [docs/master_checklist.md](./master_checklist.md) Part E & F)

---

## Step 1 Status Matrix

| Step 1 Deliverable | Status | Evidence / Notes |
| --- | --- | --- |
| Repository & spec inspection | Complete | Inspected all `app/`, `components/`, `lib/`, `ml/`, `tests/`, `docs/`, `data/`, and config files. Documented in [BASELINE_ASSESSMENT.md](./BASELINE_ASSESSMENT.md). |
| Git status & repository baseline | Complete (pushed) | Initialized Git repository on branch `main`, pushed baseline & tag `step-1-baseline` to `https://github.com/anshunigam-trigger/spend-it-right`, and converted Next.js codebase from TypeScript to JavaScript (`.js`/`.jsx` + `jsconfig.json`). |
| Local prototype data backup | Complete & verified | Created external timestamped backup at `C:\Hackthons\Encode-backups\spend-it-right-20261231T025031`; verified SHA-256 checksums, JSON parsing, and temp restore via `lib/campaigns.js`. Original files preserved. Documented in [DATA_BACKUP_RECORD.md](./DATA_BACKUP_RECORD.md). |
| Product & data policies | Complete | Created [PRODUCT_AND_DATA_POLICIES.md](./PRODUCT_AND_DATA_POLICIES.md) covering roles, permissions, campaign/plan/dataset/model lifecycles, anonymization, retention, audit logs, and observed/predicted/simulated distinctions. |
| Architecture decisions | Complete (locked) | Updated [ARCHITECTURE_DECISIONS.md](./ARCHITECTURE_DECISIONS.md) with confirmed owner decisions: **100% Python FastAPI** for all Backend/API layers and **Clerk** for authentication/organizations, plus PostgreSQL, S3-compatible storage, OR-Tools, and `SKIP LOCKED` job queues. |
| Baseline checks & pre-step cleanup | Passing | `eslint`, `node --test` (`3/3`), `py_compile ml/train.py`, `next build`, and production route smoke checks all passed on JavaScript codebase. |

---

## Workstream Status Summary

| Workstream | Current State | Blocking Gate / Next Step |
| --- | --- | --- |
| Frontend page shell | Built for prototype workflows (`Overview`, `Campaigns`, `Campaign Detail`, `Plan Studio`, `Creators`, `Trends`, `Model & Data`, `Reports`, `Settings`, `Search`). | Needs auth/org UI, real Plan Studio allocation/comparison UI, and Playwright tests in later steps. |
| Authentication & multi-tenancy | Confirmed: **Clerk** + **FastAPI** JWT verification (`Settings` unconfigured) | **Next gated step (Step 2):** Scaffold FastAPI service + Clerk auth/organization boundary once ready to start Step 2 coding. |
| PostgreSQL & migrations | Not implemented (local JSON only). | Blocked until Step 2 completes; scheduled for Step 4–5. |
| Dataset sourcing & import gate | CSV importer exists locally; **no dataset imported or legally approved**. | Candidate sources listed in [data-provenance.md](./data-provenance.md); team review/selection required before Step 8. |
| Influencer Intel ML | Training script `ml/train.py` exists (`ml/requirements.txt` pinned to `joblib==1.6.0`, `numpy==2.3.5`, `scikit-learn==1.10.0` and verified in project `.venv`). No model trained or deployed. | Blocked on approved real-post dataset (Step 8–12). |
| Trend Scout & Campaign Auditor | Historical 30-day counts and `>5×` outlier notice only. | Scheduled for Step 13–14 after data & ML baseline. |
| Orchestrator, NLU, & Optimizer | Deterministic keyword parser only; no LLM key configured, no OR-Tools optimizer. | Scheduled for Step 15–18. |
| Deployment & challenge package | Undeployed local prototype; PDF report (<=5 pages) and 2-min demo video pending completion of core workflows. | Final release gates (Step 21–23). |

---

## Unresolved Decisions & Open Uncertainties

1. **Missing spec document:** `docs/master_checklist.md` refers to `application_pages_and_functionalities.md`, which does not exist in `c:\Hackthons\Encode`. Confirm whether that document lives externally or if `prompt.md` + `docs/master_checklist.md` supersede it.
2. **Authentication & Backend stack (CONFIRMED):** Owner confirmed **Clerk** for authentication and **Python FastAPI** for all Backend/API endpoints. Clerk env keys are not yet configured locally.
3. **Longitudinal creator key storage:** Longitudinal pseudonymization policy is defined in [PRODUCT_AND_DATA_POLICIES.md](./PRODUCT_AND_DATA_POLICIES.md) §5 (organization-scoped `HMAC-SHA256` when dataset terms permit longitudinal analysis; per-import random salt otherwise). Confirm key management mechanism (dedicated `org_hmac_secret` via secret manager/KMS vs. encrypted DB key) before Step 4/8.
4. **Plan approval dual-control:** Confirm whether a `Manager` may approve their own submitted plan in small workspaces or if strict two-person approval (`Manager` submits, `Owner`/`Admin` or peer approves) is mandatory by default.
5. **Python `.venv` activation for training:** Local global Python has older `joblib==1.5.3` / `scikit-learn==1.8.0`; use `.venv` (which matches `ml/requirements.txt` pins `joblib==1.6.0`, `numpy==2.3.5`, `scikit-learn==1.10.0`) or set `PYTHON_EXECUTABLE=.venv\Scripts\python.exe` when invoking `ml/train.py`.
6. **Permitted public dataset & historical simulation cutoff:** Select and approve the real public creator-post dataset before Step 8/10, and record whether follower counts in that dataset are post-time or crawl-time.
7. **Challenge submission deadline:** Confirm the exact submission calendar date from the launch announcement (GitHub remote `origin` is already connected at `https://github.com/anshunigam-trigger/spend-it-right`).

---

## Immediate Next Step

Review and sign off on Step 1 policies and open decisions above, then proceed strictly to **Step 2: Authentication and organization model** (`Owner`, `Admin`, `Manager`, `Viewer` membership, protected routes, and session verification) without mixing in PostgreSQL full-schema migration or ML implementation yet.
