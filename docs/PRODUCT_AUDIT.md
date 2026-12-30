# Spend It Right product implementation audit

**Audit date:** 2026-12-30  
**Repository:** local Next.js App Router application in `C:\Hackthons\Encode`  
**Scope:** source-level page/control/API/data/model review, current automated test suite, and read-only HTTP smoke checks. No product data was created, edited, or deleted for this audit.

## Executive summary

This repository is a useful single-user local prototype. It has real campaign CRUD-like operations, local persistence, CSV ingestion with provenance fields, descriptive creator and hashtag views, a candidate model training script, and JSON/CSV exports. It is not a multi-tenant SaaS product yet.

There is no database schema, organization model, authentication, authorization, tenant isolation, creator shortlist, plan generation, allocation optimizer, plan approval, deployed prediction endpoint, or implemented agent orchestration. The three specialist names in the UI are status labels. The “natural-language” campaign behavior is a small deterministic keyword parser, not an LLM. No seed creator data or generated outcome values were found in the repository; creator figures are derived from imported local post records. Overview plan/approval tiles are fixed unavailable/zero UI values rather than workflow-backed records.

## Audit method and limits

- Inspected every page route, client component, API route, data/model library, existing test, and architecture/model document found in the repository.
- Ran read-only HTTP `GET` smoke checks against campaign, dataset, creator, trend, and model APIs: all returned 200. (A 200 response verifies route availability, not correctness of all returned values.)
- The existing test suite contains three Node tests covering campaign helper operations and dataset helper import behavior. These are not browser or API integration tests.
- Browser automation was unavailable in this environment, so buttons, responsive breakpoints, keyboard behavior, and visual layouts were reviewed in source but not clicked through at mobile/desktop viewport sizes. Rows marked “Implemented but not tested” are explicit about that boundary.
- No destructive endpoint (`DELETE`, archive, POST, PATCH, model training) was called against the active local workspace.

## Page-by-page audit

Classification uses the requested labels. “Implemented but not tested” means the code path exists and is wired in source, but it did not receive a direct control-level browser test.

| Page / area | Feature and observed implementation | Classification | Impact / recommended follow-up |
| --- | --- | --- | --- |
| Overview `/` — `app/page.tsx` | Campaign brief and INR budget form posts to `POST /api/campaigns`, reports errors, and navigates to the created draft. Example chips fill the brief. | Implemented but not tested | Add browser tests for validation, starter chips, request failure, success navigation, and loading state. |
| Overview | Open-campaign count and sum of manager-entered budgets derive from stored campaigns. “Plan status: Not configured” is a fixed value; “Pending approvals: 0” has no approval data source. | Partially implemented | Replace the latter tiles with explicit capability state or real workflow data; avoid implying an approval queue exists. |
| Overview | Recent campaign cards link to detail pages; empty state links to the brief form. | Implemented but not tested | Verify persisted campaigns, empty state, and narrow viewport behavior in browser. |
| Campaigns `/campaigns` — `app/campaigns/CampaignsList.tsx` | Status tabs and text search filter the in-memory campaign list; duplicate and archive actions call campaign PATCH. | Implemented but not tested | Add API/UI integration tests for each status, no-result state, duplicate, archive, and failures. |
| Campaigns | Filter controls are implemented as tabs, not a dropdown. There is no restore/unarchive action even though the revision error text suggests restoring an archived campaign. | Partially implemented | Add a restore lifecycle action or change the dead-end copy; specify archived campaign policy. |
| Campaign detail `/campaigns/[id]` — `CampaignDetailClient.tsx` | Editable brief, budget, objective selector, audience, market, platform/topic fields save through PATCH. | Implemented but not tested | Test boundary validation, stale edits, approved/archived behavior, keyboard use, and server errors. |
| Campaign detail | Plain-language revision uses deterministic keyword/currency parsing in `lib/campaigns.ts`, then stores a version snapshot. It is not an LLM. | Partially implemented | Rename as rule-based revision or replace with schema-constrained interpretation plus a clear confirmation step. Add parser edge-case tests. |
| Campaign detail | Undo and version comparison exist; comparison is an HTML disclosure. CSV/JSON exports are generated in the browser from the loaded campaign. | Implemented but not tested | Add export escaping/download tests and browser coverage for empty history and repeated undo. |
| Campaign detail | “Approve plan” is intentionally disabled because no validated plan exists. Specialist agent status rows are static “Not configured” labels. | Not implemented | Approval and agent execution require backend policies, recorded runs, permissions, and valid evidence. |
| Plan Studio `/plan-studio` — `app/plan-studio/page.tsx` | Reads dataset/model status and links to campaign drafts and data setup. It explicitly blocks allocation and approval. | Partially implemented | The status page exists; generating, comparing, revising, and saving a plan do not. |
| Creators `/creators` — `app/creators/page.tsx` | Displays anonymized summaries computed from imported posts; empty state links to data setup. No bundled demo creator records were found. | Implemented but not tested | Add import-to-profile integration and data quality tests. No creator search, filter, compare, selection, or shortlist controls exist. |
| Creator profile `/creators/[id]` | Shows observed post history and median summaries; includes a neutral outlier review signal. | Implemented but not tested | Test missing fields, long histories, unusual timestamps, and profile navigation. Signal is descriptive, not fraud detection. |
| Trends `/trends` | Computes latest/prior 30-day hashtag counts relative to newest imported post. It is historical comparison, not a future forecast. | Implemented but not tested | Test boundary dates/time zones, no prior window, empty hashtags, and label wording. No forecasting model exists. |
| Reports `/reports` | Lists campaign records and links to JSON/CSV report endpoints. | Implemented but not tested | Test download headers, formula injection handling, empty list, and missing campaign. PDF and plan reports are absent. |
| Model & Data `/data` — `DataWorkspace.tsx` | Provenance form imports CSV; delete action asks browser confirmation; model button calls local training route; notices/errors/loading states are wired in component state. | Partially implemented | Import helper is tested, but UI and API routes are not. Model training was not run; requires authorized data and Python dependencies. |
| Settings `/settings` | Shows local workspace and capability/configuration text; provider presence is derived from server environment variables. | Partially implemented | This is a read-only status page. No organization, profile, integration, role, or preference setting can be changed. |
| Search `/search` + `GlobalSearch.tsx` | Query form navigates to local campaign/creator result page. Search result links open records. | Implemented but not tested | Verify query encoding, empty query, no results, and imported creator results. Search only covers campaigns and observed creators. |
| Shared navigation | `WorkspaceSidebar.tsx` uses the current pathname to select a stable set of route links. Older per-page rails remain in markup but are hidden by global CSS. | Implemented but not tested | Test nested route active state and keyboard/mobile navigation. Remove duplicate legacy rails after regression coverage. |

## Frontend control inventory

- **Forms:** overview campaign creation; campaign detail edits; dataset import. Source code has validation/error/loading handling for these, but no end-to-end browser submission was completed.
- **Tabs/filters:** campaign status tabs plus campaign text search. No other filter controls exist.
- **Dropdowns:** campaign objective `<select>` on detail page. No other dropdown menus were found.
- **Modal:** no application modal component. Dataset deletion uses native `window.confirm`.
- **Buttons:** campaign creation, starter brief chips, duplicate/archive, edit save, undo, local CSV/JSON downloads, deterministic revision suggestions/apply, dataset import/delete, candidate model training. “Approve plan” is disabled intentionally. There are no working creator shortlist, plan generation, or approval buttons.
- **Navigation:** workspace routes and record/detail links are present. Routes returned by smoke checks are available; the UI navigation was not clicked through in browser.
- **States:** several components have empty/error/success/busy states. Initial overview fetch has no loading/error state. Creator, trend, report, and search pages primarily render server-side and have empty states; error boundaries and retry controls were not found.
- **Responsive:** CSS contains breakpoints, but no viewport screenshot or interaction test was possible. Mobile overflow, touch targets, tables, and rail behavior remain unverified.

## Backend/API inventory

| Endpoint | Current behavior | Classification | Gap |
| --- | --- | --- | --- |
| `GET /api/campaigns` | Lists local JSON campaigns | Implemented but not tested | No auth, tenant scope, pagination, or API contract test |
| `POST /api/campaigns` | Validates brief/budget and saves a draft | Implemented but not tested | No idempotency, user/org ownership, rate limiting, or API test |
| `GET /api/campaigns/:id` | Reads one campaign | Implemented but not tested | ID is not scoped to an authenticated tenant |
| `PATCH /api/campaigns/:id` | Edits, keyword-revises, undoes, duplicates, or archives | Implemented but not tested | No restore, approve, concurrency/version precondition, or API tests |
| `GET /api/data` | Returns dataset metadata | Implemented but not tested | Global local-workspace state; no tenant scope |
| `POST /api/data` | Validates multipart metadata/file, imports CSV, pseudonymizes IDs | Partially implemented | Permission is self-attested and not verified. No malware scanning, import job/status, transaction across files, or API integration test. |
| `DELETE /api/data` | Removes metadata, posts, and model artifacts | Implemented but not tested | Destructive and unauthenticated; route behavior has no direct test. |
| `GET /api/creators`, `GET /api/creators/:id` | Reads computed imported creator aggregates/history | Implemented but not tested | Read-only; no CRUD, shortlist, or tenant authorization |
| `GET /api/trends` | Returns historical hashtag snapshot | Implemented but not tested | No forecast endpoint/model, filter window, or pagination |
| `GET /api/model` | Reads local candidate report | Implemented but not tested | Report may be absent; no artifact registry or deployment state machine |
| `POST /api/model` | Executes Python training process with timeout | Partially implemented | Not run/tested here; no job queue, concurrency lock, artifact signature, or model-serving route |
| `GET /api/reports/:id` | JSON/CSV campaign record and evidence status download | Implemented but not tested | No auth/audit event; no plan allocation, approval artifact, or PDF |

Request parsing and several field bounds exist. Unexpected filesystem/JSON failures are generally not normalized to stable API errors. No authentication, authorization, CSRF strategy, per-user rate limits, or tenant scoping exist. The API GET smoke check showed these routes responded 200 in the active local app; it did not exercise writes.

## Database and persistence findings

- There is **no database schema or database dependency** in `package.json`. Existing architecture decision `docs/decisions/0001-local-json-prototype-store.md` documents JSON as a prototype boundary.
- Campaigns live in `campaigns.json`; dataset metadata and post rows live in `dataset.json` and `posts.json`; model artifacts/reports live under `models/` within the same local directory.
- The directory defaults to `data/local` and can be changed with `SPEND_IT_RIGHT_DATA_DIR`. Files are ignored by Git.
- Writes use temporary files and rename, which reduces partial-file exposure for an individual file. There is no transaction across dataset metadata/posts, process lock, optimistic concurrency, or safe multi-worker coordination. Concurrent reads-modify-writes can lose updates.
- Relationships are implicit: campaign is standalone; dataset metadata belongs only to this directory; posts refer to pseudonymized creator keys; models refer to dataset IDs/hashes in report JSON. No foreign keys or organization/user/campaign-plan relationships exist.
- No indexes exist. Creator pages aggregate all stored posts in memory; one profile API reads and recomputes all creators. List endpoints have no pagination. The importer accepts up to 250,000 post rows, so request-time aggregation may become slow or memory-heavy.
- Unit tests prove helper-level campaign create/read/revise/undo/duplicate/archive and a small dataset import/anonymization path using temporary folders. They do not prove a new OS process can reopen the files, API CRUD, malformed files, concurrent writes, or restart recovery.

## Product workflow coverage

| Requested workflow | Status | What exists / what blocks completion |
| --- | --- | --- |
| A. Create organization and authenticate | Not implemented | No org/user schema, sign-up, login, session, password handling, or access control. |
| B. Create a campaign | Implemented but not tested | Brief/budget form and campaign POST; only a local draft is created. |
| C. Enter natural-language brief | Partially implemented | Text is accepted and some fields are populated by keyword heuristics. No LLM/NLU or user-confirmed interpretation object. |
| D. Save and retrieve campaign | Implemented but not tested | JSON persistence and campaign read routes; persistence is single-process local prototype behavior. |
| E. View and compare creator profiles | Partially implemented | Read-only individual profiles and observed stats exist. No side-by-side profile comparison. |
| F. Create creator shortlist | Not implemented | No shortlist data type, campaign association, controls, or endpoints. |
| G. Generate campaign plan | Not implemented | Plan Studio is a status screen; no agent orchestration, optimizer, or allocation. |
| H. Revise budget and creator selection | Partially implemented | Budget/objective/constraints can be revised. There is no creator selection/allocation to revise. |
| I. Save different plan versions | Not implemented | Campaign field snapshots exist; there are no plan/portfolio versions. |
| J. Approve and export a campaign plan | Partially implemented | Campaign details and evidence-status exports work in code; approval is disabled and no plan is exported. |

## AI/ML readiness

- **Trend Scout:** deterministic hashtag-window counts only; no agent execution or future forecast.
- **Influencer Intel:** Python feature generation and chronological training/evaluation code exists. No model was trained during this audit, no data is bundled, and no inference endpoint loads the saved artifact.
- **Campaign Auditor:** a deterministic within-creator median outlier review signal exists. It is not an agent and does not establish fraud or misconduct.
- No LLM SDK or provider integration appears in dependencies or request flows. Environment settings only display whether provider variables are present; there is no generation call.
- Objective, audience, market, topics, and revisions can be inferred with regex/keyword rules. These are not predictions, but users could mistake the “plain language” affordance for richer reasoning unless the UI continues to label it as rule-based.
- No simulated creator/outcome numbers were found in product data. Fixed dashboard tiles (not configured, zero pending approvals) and specialist labels are UI constants, not evidence-backed values.
- Candidate model quality has not been evaluated on an authorized real dataset. The training report is explicitly a candidate and contains an observed-target limitation, but there is no registry, approval record, monitoring, or deployment gate.

## Exact implementation order

1. **Lock product and data policy.** Define org membership roles, campaign/plan states, creator data permission review, retention/deletion, and what evidence is allowed to support outputs. Write acceptance criteria before adding SaaS access.
2. **Add identity and organization tenancy.** Add sign-in/session, organization creation/membership, role model, and deny-by-default tenant authorization. Test cross-tenant reads and writes before shared deployment.
3. **Introduce PostgreSQL and migrations.** Create tenant-scoped users/orgs, campaigns, campaign versions, dataset provenance, imported posts/creator aggregates, model runs, plans, approvals, and audit events. Add unique/FK/check constraints and query indexes. Back up and migrate local prototype data only if needed.
4. **Move persistence behind repositories and harden APIs.** Replace direct JSON access, normalize error responses, validate request schemas, add API integration tests, CSRF/rate/body-limit controls, concurrency tests, and audited destructive/export actions.
5. **Finish campaign lifecycle.** Keep brief entry and editable interpretation, add restore/archive semantics and status history, clarify deterministic parsing, and test create/read/edit/revise/undo/duplicate end to end.
6. **Make dataset lifecycle production-safe.** Add reviewed source permissions, transactional import/versioning, asynchronous large imports, delete/retention behavior, provenance lineage, schema edge-case tests, and tenant-level access checks.
7. **Complete evidence browsing.** Add scalable creator aggregation, pagination and filters, profile comparison, and an authenticated campaign-linked shortlist. Keep observed values, sample windows, missingness, and provenance visible.
8. **Validate model and trend targets.** Define supported population, outcomes, horizons, minimum history, baseline, temporal/creator holdouts, subgroup tests, and calibration criteria. Do not deploy if authorized data or evaluation does not meet the gates.
9. **Build model and specialist services.** Version training/inference artifacts, add a model registry and approval state, implement Trend Scout and Campaign Auditor contracts, and implement Influencer Intel inference only after evaluation passes. Persist every run, evidence set, limitation, and failure.
10. **Implement deterministic plan generation.** Specify feasibility constraints, objective weights and reproducibility; implement optimizer independent of any LLM; validate all budgets and allocations server-side.
11. **Add shortlist-to-plan workflow and immutable plan versions.** Generate from a campaign plus selected creators, let users revise budget/selection, compare alternatives, and save complete plan snapshots tied to evidence/model versions.
12. **Add approval and export.** Allow authorized roles to approve one immutable plan version, record actor/time/reason, and export the approved plan plus reproducibility/provenance details. Keep approval blocked for stale evidence or invalid constraints.
13. **Complete quality and release operations.** Add full Playwright desktop/mobile workflow coverage, accessibility/keyboard checks, load tests, observability, alerting, backups/restore drills, deployment configuration, rollback, and a production readiness review.

This sequence resolves the critical isolation/data integrity risks before implementing recommendations and makes the requested A–J workflow testable at every boundary.
