# Spend It Right — Master Product & Engineering Checklist

**Purpose:** One authoritative checklist of what has been planned, what has been built, what remains, and the order in which we will complete the product.

**Project:** Spend It Right — AI-native creator campaign planning and investment platform  
**Product owner / working mode:** Build and validate incrementally with Codex  
**Status snapshot:** 31 December 2026  
**Rule:** Work through this checklist in order. Do not start a later phase until the current phase passes its exit criteria.

---

## 0. How to read this checklist

| Marker | Meaning |
|---|---|
| `[x]` | Done or documented as completed. |
| `[~]` | Partially done, implemented but not fully tested, or needs verification. |
| `[ ]` | Not yet done. |
| `[!]` | Important risk, blocker, or decision required before proceeding. |

A page existing in the frontend does **not** mean the business workflow behind it is complete. A model-training script does **not** mean a trained model is approved or serving predictions. A public URL does **not** mean the data is licensed for every intended use.

This file is a progress tracker. Update the status only after implementation evidence and tests exist. Do not mark an item complete because Codex generated a component or documentation for it.

---

# PART A — WHAT WE HAVE DONE SO FAR

## 1. Challenge understanding and product direction

- [x] Received and reviewed the EnCode / Live2.ai **Spend It Right** problem statement.
- [x] Identified the core product problem: turn a brand's natural-language campaign goal and budget into an explainable creator investment plan.
- [x] Identified the three required specialist agents:
  - [x] **Trend Scout:** determine which topics are likely to grow.
  - [x] **Influencer Intel:** predict how a creator's next posts may perform relative to their usual posts, using a model trained by the team on real post/performance data.
  - [x] **Campaign Auditor:** assess suspicious/unusual metrics and brand suitability; flag for review rather than accuse creators of fraud.
- [x] Identified the central product workflow: campaign brief → evidence and predictions → creator portfolio → budget allocation → explanation and uncertainty → manager revision → approval.
- [x] Recorded the challenge's judging weights: AI-native experience 40%, prediction and reasoning 40%, technical execution 20%.
- [x] Recorded the challenge deliverables: documented GitHub repository, working web/mobile prototype, report of up to five pages, and a two-minute demo video.
- [x] Recorded the responsible-use requirements: use permitted public data, cite sources, anonymize creator names in submissions, do not contact creators, and treat suspicious metrics as a review signal rather than an accusation.

## 2. Product and technical planning

- [x] Created `prompt.md` as the main Codex product/engineering prompt.
- [x] Created `application_pages_and_functionalities.md` describing the application navigation, pages, contents, and expected functionality.
- [x] Defined a product direction: a premium creator-economy / creator-marketing SaaS for brand managers and agencies, not a disposable hackathon dashboard.
- [x] Established the brand manager as the primary decision-maker. A creator-facing portal is a possible later product extension, not an MVP requirement.
- [x] Proposed the main technology direction: Next.js + TypeScript frontend, Python + FastAPI backend, PostgreSQL, CatBoost/XGBoost for tabular prediction, LangGraph or equivalent orchestration, and OR-Tools for constrained allocation.
- [x] Proposed the three agents plus a central campaign orchestrator and a deterministic optimization engine.
- [x] Defined the main application areas: Overview, Campaigns, Plan Studio, Creator Intelligence, Trends, Reports, Model & Data, and Settings, plus authentication/onboarding and campaign/creator detail views.
- [x] Defined the requirement that observed metrics, ML predictions, and simulated assumptions must be visually and technically distinguished.

## 3. Frontend and repository audit

- [x] User confirmed that all planned application pages have been built and are working at the frontend level.
- [x] Codex/source-level product audit was produced for the local Next.js App Router repository.
- [x] Audit inspected pages, client components, API routes, data/model libraries, existing tests, and read-only HTTP smoke checks.
- [x] Audit recorded that the application is currently a useful single-user local prototype, not a multi-tenant SaaS product.
- [x] Audit recorded that current persistence is local JSON files, not PostgreSQL.
- [x] Audit recorded that campaign CRUD-like behavior, CSV ingestion, descriptive creator/hashtag views, candidate model training code, and JSON/CSV exports exist in some form.
- [x] Audit produced a page-by-page status, frontend control inventory, API inventory, persistence findings, workflow coverage, AI/ML readiness, and a recommended implementation order.
- [x] Received a separate **Missing Functionality** list.
- [x] Received a separate **Technical Risks** list.

## 4. Existing implementation — confirmed or reported by the audit

These are the current prototype capabilities. They are not all fully tested or production-ready.

- [x] Overview page has a campaign brief and INR budget form connected to campaign creation API code.
- [x] Campaign list page has status tabs, text search, duplicate and archive actions in code.
- [x] Campaign detail has editable brief, budget, objective, audience, market, platform/topic fields, save behavior, history snapshots, undo/comparison UI, and JSON/CSV export code.
- [x] Creator list and creator profile pages display anonymized creator summaries derived from imported post records.
- [x] Trends page computes historical hashtag-window comparisons; this is descriptive historical analysis, not a forward forecast.
- [x] Reports page lists campaign records and links to JSON/CSV exports; approval-ready PDF plan reports are absent.
- [x] Model & Data page has a CSV source/import form and a local training action wired in the UI.
- [x] Dataset import helper and creator pseudonymization code exist.
- [x] Python ML feature/training/evaluation code exists as a candidate pipeline; no approved inference model is deployed.
- [x] Campaign plain-language revision has deterministic keyword/currency parsing; it is not an LLM-based understanding system.
- [x] Campaign and dataset helper tests exist. The source audit reported three Node tests; they are helper-level tests, not full API/browser integration coverage.
- [x] Read-only API smoke checks returned HTTP 200 for several GET routes. This only verifies route availability, not full correctness or security.

## 5. Planning artefacts and reports already available

- [x] `prompt.md` — main product and Codex implementation specification.
- [x] `application_pages_and_functionalities.md` — detailed page and feature specification.
- [x] `PRODUCT_AUDIT.md` — repository/source audit produced by Codex.
- [x] `MISSING_FUNCTIONALITY.md` — missing feature inventory supplied from the audit.
- [x] `TECHNICAL_RISKS.md` — technical risk and release guardrail inventory supplied from the audit.
- [ ] Confirm all five files are present in the current project repository and committed to Git.
- [ ] Create one canonical `docs/MASTER_CHECKLIST.md` in the project repository using this checklist.

---

# PART B — CURRENT PRODUCT STATUS

## 6. Important distinction: frontend completion vs product completion

The user has confirmed that all pages are built and working as pages. The source audit still found several page-level controls and workflows that are placeholders, untested, or blocked intentionally. Therefore:

- [x] Main application page structure exists.
- [~] Some frontend forms/actions are connected to local APIs but were not browser-tested end to end.
- [~] Several pages display real aggregates from imported local posts, but these are limited by current local JSON storage and data volume.
- [ ] Secure multi-user SaaS foundation is not implemented.
- [ ] Full creator shortlist-to-campaign workflow is not implemented.
- [ ] Campaign plan generation and allocation optimizer are not implemented.
- [ ] Three live agent runtimes are not implemented.
- [ ] A validated production prediction model is not deployed.
- [ ] Plan versioning and approval lifecycle are not implemented.
- [ ] Production operations, monitoring, backup and restore are not configured.

## 7. Page-by-page status tracker

| Page / area | Current status | Remaining work |
|---|---|---|
| Login / onboarding | `[ ]` Not implemented as real identity workflow | Registration, secure login/session, organizations, invitations, membership and roles. |
| Overview | `[~]` Page and campaign brief flow exist | Browser tests; real plan and approval data; robust loading/error/retry states; remove misleading fixed status tiles. |
| Campaigns | `[~]` List, search, tabs, duplicate/archive logic exist | API tests, pagination, restore/unarchive policy, tenant scope, durable DB. |
| Campaign detail | `[~]` Editing/history/revision/export logic exists locally | Replace local persistence; concurrency/version checks; confirm brief interpretation; connect plans and creator allocations. |
| Plan Studio | `[ ]` Status/workspace shell exists; allocation/approval intentionally blocked | Typed plan contract, agent evidence, deterministic optimizer, immutable plan versions, revision, approval. |
| Creator Intelligence | `[~]` Read-only anonymized profiles and post histories exist | Search/filter, pagination, campaign shortlist, side-by-side comparison, provenance/missingness, tenant-safe storage. |
| Creator profile | `[~]` Observed history and median summaries exist | Scalable aggregates, data-quality indicators, verified observed/forecast separation, prediction once model passes gate. |
| Trends | `[~]` Historical hashtag windows exist | Trend definition, forecasting horizon, leakage-safe evaluation, forecast intervals and evidence. |
| Reports | `[~]` JSON/CSV campaign/evidence exports exist | Authorized/audited exports; plan/approval report; PDF later; reproducibility/provenance. |
| Model & Data | `[~]` CSV import and candidate training UI/code exist | Source review, safe import jobs, transactional data versioning, model registry, approval and inference. |
| Settings | `[~]` Read-only status page exists | Workspace, profile, members, roles, integrations, AI configuration, audit logs. |
| Global search | `[~]` Campaign/creator local search exists | Tenant-scoped search, pagination, filters, tests. |
| Shared navigation | `[~]` Workspace navigation exists | Browser/mobile/keyboard/accessibility tests; remove legacy duplicate navigation after tests. |

---

# PART C — WHAT WE MUST BUILD

# PHASE 0 — Product policies, scope freeze and engineering baseline

**Priority:** P0  
**Purpose:** Agree on product rules and data boundaries before changing the architecture.  
**Do not skip this phase.**

## 8. Product rules and decision records

- [ ] Confirm the primary customer: brand managers and marketing agencies.
- [ ] Confirm the primary user journey: create a campaign and approve an evidence-backed creator investment plan.
- [ ] Keep the creator-facing portal out of MVP scope.
- [ ] Define supported platforms for the first release (only those supported by available permitted data).
- [ ] Define supported campaign objectives: reach, engagement, or a clearly specified combination.
- [ ] Define the supported audience/market/niche fields and what happens when data is missing.
- [ ] Define whether the first product supports one currency (INR) and explicit currency formatting/parsing rules.
- [ ] Define the campaign lifecycle: Draft → Planning → Pending Approval → Approved → Archived (revise only through a new plan version after approval).
- [ ] Define dataset lifecycle: Pending Review → Approved → Importing → Active / Failed / Retired / Rejected.
- [ ] Define model lifecycle: Candidate → Evaluated → Approved → Deployed → Retired / Rolled Back.
- [ ] Define agent run lifecycle: Queued → Running → Succeeded / Partial / Failed / Cancelled.
- [ ] Define plan lifecycle: Draft → Generated → Revised → Submitted → Approved / Rejected / Superseded.
- [ ] Define roles and what each role may do.
- [ ] Define retention and deletion behavior for organizations, source datasets, imported rows, derived features, predictions, exports and model artifacts.
- [ ] Define the evidence requirements for every metric displayed to a user.
- [ ] Define how stale data is identified and how it blocks or warns on a plan.
- [ ] Define product language so “observed”, “predicted”, “simulated”, “unavailable” and “estimated” are not conflated.
- [ ] Define what the application must do when one agent fails or agents disagree.
- [ ] Define the initial production deployment boundary and what data may be used before release.

## 9. Data policy and challenge compliance

- [ ] Create a source approval policy; public accessibility alone must not be treated as permission for collection, storage, training or redistribution.
- [ ] Record dataset owner, source URL, license, provenance, permission basis/evidence, reviewer, approval date and restrictions.
- [ ] Require human review before a dataset enters the active ingestion/training pipeline.
- [ ] Document personal-data minimization and creator pseudonymization.
- [ ] Decide whether longitudinal creator linkage is necessary and lawful. Current random per-import salts prevent stable linkage across imports; do not change this until the identity/privacy decision is documented.
- [ ] Ensure names of creators are hidden/anonymized in submitted challenge materials as required.
- [ ] Do not contact creators as part of the challenge workflow.
- [ ] Label creator prices, campaign costs, brand campaigns and other simulated values explicitly.
- [ ] Do not claim ROI or guaranteed campaign performance unless the outcome and cost data support it.
- [ ] Create a clear data deletion and source takedown process.

## 10. Repository and engineering baseline

- [ ] Confirm `prompt.md` and `application_pages_and_functionalities.md` are in the repository.
- [ ] Add all audit reports under `docs/`.
- [ ] Add this master checklist under `docs/MASTER_CHECKLIST.md`.
- [ ] Inspect current Git status and create a baseline commit/tag before substantial refactoring.
- [ ] Confirm local development commands for frontend, backend, tests and ML scripts.
- [ ] Confirm Python and Node versions and pin dependencies.
- [ ] Create `.env.example` with variable names only; never commit secrets.
- [ ] Establish formatting, linting, type-checking and test commands.
- [ ] Document current local JSON data and model artifact locations before migration.
- [ ] Make a safe backup of local prototype data before any persistence migration.

**Phase 0 exit criteria**

- [ ] Policies and lifecycle states are documented and reviewed.
- [ ] Source/data restrictions are documented.
- [ ] Current repository state and prototype data are backed up.
- [ ] Baseline commit exists.
- [ ] No ambiguous product rule remains that would materially change the database design.

---

# PHASE 1 — Authentication, organizations and multi-tenancy

**Priority:** P0  
**Purpose:** Make the system safe for more than one user/organization.

## 11. Identity and authentication

- [ ] Select and document an established authentication solution compatible with the current stack.
- [ ] Implement sign-up/registration.
- [ ] Implement login and logout.
- [ ] Implement verified server-side session handling.
- [ ] Implement secure cookies/session settings.
- [ ] Implement session expiration and revocation.
- [ ] Implement password reset or provider-managed account recovery.
- [ ] Implement email verification if required by the identity provider.
- [ ] Implement protected application routes.
- [ ] Implement authentication middleware/dependencies for every protected API route.
- [ ] Ensure missing identity configuration fails closed in production.
- [ ] Never use a client-supplied user ID as the authenticated actor.
- [ ] Never expose access tokens, passwords or provider secrets in logs or browser bundles.

## 12. Organizations and membership

- [ ] Create organization registration/creation flow.
- [ ] Create organization membership model.
- [ ] Allow a user to belong to multiple organizations.
- [ ] Add workspace/organization switcher.
- [ ] Implement invitation creation and acceptance.
- [ ] Implement invitation expiry and revocation.
- [ ] Implement member list and member removal.
- [ ] Implement role assignment with permission checks.
- [ ] Implement owner/admin/manager/viewer roles.
- [ ] Prevent removal or downgrade of the last organization owner.
- [ ] Record organization membership changes in audit events.

## 13. Authorization and tenant isolation

- [ ] Resolve organization context from verified session and membership.
- [ ] Scope every organization-owned read/write query by organization ID.
- [ ] Add authorization checks to all `/api/*` routes.
- [ ] Apply tenant scope to campaign endpoints.
- [ ] Apply tenant scope to creator shortlists and campaign associations.
- [ ] Apply tenant scope to dataset metadata and imported data.
- [ ] Apply tenant scope to model runs, predictions and agent runs.
- [ ] Apply tenant scope to reports, downloads and exports.
- [ ] Apply tenant scope to settings and audit events.
- [ ] Deny by default when actor, membership or organization context is missing.
- [ ] Use database row-level security where supported and appropriate, as defence in depth.
- [ ] Add tests for cross-tenant read denial.
- [ ] Add tests for cross-tenant write/update/delete denial.
- [ ] Add tests for role-restricted operations.

**Phase 1 exit criteria**

- [ ] Users can register/login/logout and create an organization.
- [ ] Multiple organizations can coexist.
- [ ] Membership and roles work.
- [ ] Every protected route authenticates and authorizes the actor.
- [ ] Cross-tenant access tests pass for reads and writes.
- [ ] Production does not start in an insecure/no-auth mode.

---

# PHASE 2 — PostgreSQL, schema, migrations and repositories

**Priority:** P0  
**Purpose:** Replace fragile local JSON persistence with durable transactional storage.

## 14. Database foundation

- [ ] Select managed PostgreSQL/deployment strategy and document it.
- [ ] Add database configuration using server-side environment variables.
- [ ] Add connection pooling and safe connection lifecycle.
- [ ] Define version-controlled migrations.
- [ ] Define development, test and production database configurations.
- [ ] Add migration status/check command.
- [ ] Add indexes for common tenant-scoped queries.
- [ ] Add foreign keys, unique constraints and check constraints.
- [ ] Add transaction support for multi-record operations.
- [ ] Add optimistic concurrency/version preconditions where simultaneous edits are possible.

## 15. Required data entities

Design and migrate entities for at least:

- [ ] Users / identity references.
- [ ] Organizations.
- [ ] Organization memberships.
- [ ] Invitations.
- [ ] Campaigns.
- [ ] Campaign history/status events.
- [ ] Creators (pseudonymous platform identity where appropriate).
- [ ] Creator posts.
- [ ] Creator metric observations and observation dates.
- [ ] Creator shortlists / campaign-creator relationships.
- [ ] Dataset sources and permission reviews.
- [ ] Dataset versions/import jobs.
- [ ] Model definitions and model versions.
- [ ] Training/evaluation runs.
- [ ] Predictions and prediction intervals.
- [ ] Agent executions and agent evidence.
- [ ] Campaign plans.
- [ ] Immutable plan versions.
- [ ] Creator allocations within each plan version.
- [ ] Plan assumptions, objective metrics and constraint snapshots.
- [ ] Approvals/rejections tied to exact plan versions.
- [ ] Reports/exports.
- [ ] Append-only audit events.
- [ ] Background jobs and job status.

## 16. Repository migration

- [ ] Introduce repository/data-access modules between API handlers and persistence.
- [ ] Move campaign operations to PostgreSQL repositories.
- [ ] Move dataset metadata to PostgreSQL.
- [ ] Move post records to PostgreSQL or a documented database/object-storage design.
- [ ] Store large uploaded source files/model artifacts in controlled object storage, not local ephemeral serverless disk.
- [ ] Keep only non-production import/migration utilities for legacy JSON.
- [ ] Remove JSON as the normal production persistence path.
- [ ] Do not silently fall back to JSON if the database is unavailable.
- [ ] Add a one-time migration/import utility if old local prototype data is worth preserving.
- [ ] Validate row counts and references before/after migration.
- [ ] Keep the old source backup until migration is verified and signed off.

**Phase 2 exit criteria**

- [ ] PostgreSQL is the source of truth.
- [ ] Migrations work from an empty database and from the prior schema.
- [ ] Core campaign operations persist across process restart.
- [ ] Foreign keys and tenant-aware constraints are enforced.
- [ ] Concurrent update tests do not lose writes silently.
- [ ] No production route relies on local JSON persistence.

---

# PHASE 3 — API hardening, reliability and operational safety

**Priority:** P0/P1

## 17. API contracts and security controls

- [ ] Define typed request/response schemas for each endpoint.
- [ ] Standardize error response format and status codes.
- [ ] Add schema validation at API boundaries.
- [ ] Add CSRF protection for cookie-authenticated state-changing requests.
- [ ] Set appropriate SameSite, Secure and HttpOnly cookie attributes.
- [ ] Add rate limits for login, invitations, imports, exports, model jobs and expensive endpoints.
- [ ] Add request body and upload byte limits.
- [ ] Add timeouts and cancellation handling.
- [ ] Add idempotency protection to operations that may be retried.
- [ ] Add pagination and bounded page sizes to list endpoints.
- [ ] Add server-side filtering/sorting rather than loading all records into memory.
- [ ] Normalize filesystem, database, validation and provider errors.
- [ ] Add safe retry behavior where retries cannot duplicate side effects.
- [ ] Ensure destructive routes require appropriate role and confirmation.

## 18. Audit logs and traceability

- [ ] Record authentication/security events where appropriate.
- [ ] Record organization/member/role changes.
- [ ] Record dataset source approval/rejection.
- [ ] Record dataset import, activation, deletion and export.
- [ ] Record model training, evaluation, approval, deployment and rollback.
- [ ] Record agent runs and failures.
- [ ] Record plan creation/revision/submission/approval/rejection.
- [ ] Record report/export downloads.
- [ ] Store actor, organization, timestamp, action, resource ID, result and reason where appropriate.
- [ ] Make audit events append-only for normal application users.
- [ ] Do not store secrets or unnecessarily sensitive payloads in audit logs.

## 19. Backups, restore and retention

- [ ] Select and configure managed database backups.
- [ ] Define backup frequency and retention.
- [ ] Configure object-storage backup/versioning for approved source/artifact files where required.
- [ ] Document point-in-time recovery options if available.
- [ ] Write a restore runbook.
- [ ] Perform a restore drill in a non-production environment.
- [ ] Verify restored records, references and artifacts.
- [ ] Implement organization/user/data deletion workflow.
- [ ] Implement dataset and derived-data deletion workflow.
- [ ] Document what must be deleted or retrained when a source is withdrawn.

## 20. Observability

- [ ] Add structured server-side logs.
- [ ] Add request IDs/correlation IDs.
- [ ] Add error monitoring.
- [ ] Add metrics for API latency, errors, database health and job queues.
- [ ] Add alerts for critical failures.
- [ ] Avoid logging credentials, private creator data or full uploaded content unnecessarily.
- [ ] Add health/readiness endpoints that do not reveal secrets.

**Phase 3 exit criteria**

- [ ] API schemas and errors are consistent.
- [ ] Sensitive writes/exports are authorized and audited.
- [ ] Rate/body/time limits exist for expensive operations.
- [ ] Backup and restore are tested, not merely documented.
- [ ] Logs and monitoring make failures diagnosable.

---

# PHASE 4 — Dataset sourcing, governance and import pipeline

**Priority:** P0/P1  
**Purpose:** Obtain suitable permitted real-post data before making model claims.

## 21. Dataset research and selection

- [ ] Identify candidate datasets with real post-level observations.
- [ ] Verify dataset source, owner, license and permitted intended uses.
- [ ] Verify whether model training is permitted.
- [ ] Verify whether storage, transformation and redistribution are permitted.
- [ ] Record platform, geography, observation period and collection methodology where known.
- [ ] Inspect available columns and data dictionary.
- [ ] Check whether views/reach are actual observations or absent/derived.
- [ ] Check timestamp quality and whether fields were recorded at publication time or later.
- [ ] Check creator identity/linkage properties and whether longitudinal linkage is allowed.
- [ ] Check missingness, duplication, sample bias and creator/category coverage.
- [ ] Select a manageable initial subset if a large dataset is too expensive to process.
- [ ] Record limitations and dataset selection rationale.
- [ ] Do not fabricate missing views, impressions, follower counts or engagement labels.

## 22. Safe import workflow

- [ ] Implement source registration and pending-review status.
- [ ] Require review approval before ingestion.
- [ ] Use a robust streaming CSV parser.
- [ ] Handle BOM and UTF-8 text correctly.
- [ ] Handle commas, quotes, escaped quotes and unusual line endings.
- [ ] Detect duplicate/ambiguous headers and aliases.
- [ ] Reject unsupported or sensitive columns according to policy.
- [ ] Limit upload bytes, rows, columns and cell length.
- [ ] Validate dates, numeric ranges and required fields.
- [ ] Detect duplicates and malformed records.
- [ ] Protect exports from spreadsheet formula injection.
- [ ] Track import job state, counts, warnings and errors.
- [ ] Import into staging/versioned tables first.
- [ ] Activate a new dataset version only after full validation.
- [ ] Use a transaction or safe version pointer so failed import cannot partially replace active data.
- [ ] Preserve provenance from source row to transformed record.
- [ ] Support rollback to prior active version.
- [ ] Implement tenant-aware dataset access and deletion.
- [ ] Decide and document stable vs per-import pseudonymous creator identity semantics.

## 23. Data quality and feature-ready dataset

- [ ] Define canonical post schema.
- [ ] Define canonical creator-observation schema.
- [ ] Standardize timestamps/time zones.
- [ ] Distinguish post publication time from measurement/collection time.
- [ ] Distinguish views, reach, impressions, likes, comments and shares.
- [ ] Preserve missing values as missing; do not silently impute labels.
- [ ] Record measurement source and date for follower counts and post outcomes.
- [ ] Build reproducible cleaning scripts.
- [ ] Create data quality report per dataset version.
- [ ] Store dataset hash/version and preprocessing version.

**Phase 4 exit criteria**

- [ ] At least one suitable dataset is approved for the intended use.
- [ ] Data dictionary and provenance are documented.
- [ ] Import is staged, validated, transactional and auditable.
- [ ] Data quality report exists.
- [ ] No fabricated labels or unverified permissions are used.

---

# PHASE 5 — Creator Intelligence product workflows

**Priority:** P1  
**Purpose:** Turn read-only creator summaries into campaign-linked evidence and portfolio management.

## 24. Creator profiles and observed data

- [ ] Persist creator records and post relationships in PostgreSQL.
- [ ] Display source and last-observed date for metrics.
- [ ] Display sample size and observation window.
- [ ] Display missing data clearly.
- [ ] Distinguish lifetime, recent-window and post-level metrics.
- [ ] Avoid treating follower count as a performance guarantee.
- [ ] Add scalable aggregates/materialized summaries where justified.
- [ ] Add server pagination for creators and posts.
- [ ] Add category/niche filters only where data supports them.
- [ ] Add platform filters only where data supports them.
- [ ] Add search with tenant scope.
- [ ] Keep creator names anonymized in challenge submission/export material.

## 25. Campaign shortlist

- [ ] Create campaign-linked shortlist records.
- [ ] Add creator to shortlist.
- [ ] Remove creator from shortlist.
- [ ] Reorder or prioritize candidates if useful.
- [ ] Store who added/removed a creator and when.
- [ ] Add internal notes/reasons.
- [ ] Prevent duplicate shortlist entries for the same campaign/creator.
- [ ] Add shortlist list and empty states in the UI.
- [ ] Add API and database tests.

## 26. Creator comparison

- [ ] Allow selection of two or more creators for comparison.
- [ ] Compare observed metrics over equivalent time windows where possible.
- [ ] Compare sample sizes and missingness.
- [ ] Compare content/niche evidence.
- [ ] Compare predicted performance only after approved inference exists.
- [ ] Compare price only when verified or clearly labelled simulated/assumed.
- [ ] Display data source and observation date per metric.
- [ ] Avoid presenting unsupported audience demographics.
- [ ] Add comparison URL/state and browser tests.

**Phase 5 exit criteria**

- [ ] A manager can inspect creators, shortlist them for a campaign and compare candidates.
- [ ] All displayed creator metrics have provenance, observation windows and missingness context.
- [ ] Shortlist and comparison persist and are tenant-secure.

---

# PHASE 6 — ML: Influencer Intel prediction pipeline

**Priority:** P1 / core challenge requirement  
**Purpose:** Train, evaluate, approve and serve a real model using permitted real post outcomes.

## 27. Define the prediction task before training

- [ ] Define the population the model is intended to cover.
- [ ] Define the prediction unit (creator-post or creator-content-category-post).
- [ ] Define supported platforms and content types.
- [ ] Define one primary target with adequate reliable data.
- [ ] Prefer actual views/reach if reliably observed; otherwise begin with actual likes/comments and state the limitation.
- [ ] Do not claim view prediction if actual view labels are unavailable.
- [ ] Define prediction horizon and the information available at prediction time.
- [ ] Define minimum creator history requirements.
- [ ] Define handling for new creators and unseen categories.
- [ ] Define target transformations (for example log1p for skewed positive counts where appropriate).
- [ ] Define success criteria before looking at test performance.

## 28. Feature engineering and leakage prevention

- [ ] Build features from information available before the target post goes live.
- [ ] Create historical creator aggregates using only prior posts.
- [ ] Include recent performance windows.
- [ ] Include content category/type and text/topic features if permitted and reliable.
- [ ] Include posting cadence and history length.
- [ ] Include historical likes/comments/views only if they existed before prediction time.
- [ ] Record feature observation timestamps.
- [ ] Exclude post-publication information from features.
- [ ] Exclude follower counts recorded later unless clearly handled and disclosed.
- [ ] Detect train/test leakage by creator and time.
- [ ] Version feature code and schema.

## 29. Model training and evaluation

- [ ] Establish simple baseline: creator's own recent average.
- [ ] Establish second baseline: LLM guess from exactly the same permitted input information, as requested by the challenge, with no invented data.
- [ ] Train a tabular model such as CatBoost or XGBoost; choose based on evidence, not fashion.
- [ ] Use chronological train/validation/test splits.
- [ ] Test on later posts using only information known before publication.
- [ ] Add creator-held-out or creator-group robustness evaluation where feasible.
- [ ] Evaluate MAE and RMSE; add R² only where meaningful.
- [ ] Compare model against both required baselines.
- [ ] Analyze performance by creator size, category, content type, period and data availability.
- [ ] Analyze missingness and outlier sensitivity.
- [ ] Produce low-to-high prediction intervals.
- [ ] Measure interval coverage; an advertised 80% interval should contain about 80% of relevant real outcomes over a sufficiently large evaluation sample.
- [ ] Report failure cases and limits honestly.
- [ ] Compare campaign picks against most-followed creators using the same budget and assumed prices, as requested by the challenge.
- [ ] Do not tune against the final test set.
- [ ] Save reproducible training configuration, seed, data version, feature version and metrics.

## 30. Model registry and production inference

- [ ] Separate training jobs from inference requests.
- [ ] Move training to a background job queue/worker.
- [ ] Add job locking, quotas, cancellation and resource limits.
- [ ] Store artifacts in controlled object storage or another durable artifact store.
- [ ] Register candidate model version, data lineage, feature schema and evaluation report.
- [ ] Validate artifact integrity and schema compatibility.
- [ ] Define model approval gate based on baseline comparison and calibration.
- [ ] Only approved models can be deployed for product predictions.
- [ ] Add secure artifact loading in inference service.
- [ ] Add prediction API with typed inputs/outputs.
- [ ] Return point estimate, interval, model version, target definition and limitations.
- [ ] Record inference time, model version and input evidence reference.
- [ ] Add model rollback and retire lifecycle.
- [ ] Ensure frontend never treats a candidate report as a live prediction.

**Phase 6 exit criteria**

- [ ] Model is trained on approved real post/outcome data.
- [ ] Chronological test and required baselines are reported.
- [ ] Prediction interval coverage is evaluated.
- [ ] Leakage and subgroup limitations are documented.
- [ ] Candidate model passes an explicit approval gate.
- [ ] Inference endpoint serves versioned, reproducible predictions.
- [ ] UI shows model uncertainty, provenance and limitations.

---

# PHASE 7 — Trend Scout and Campaign Auditor

**Priority:** P1

## 31. Trend Scout

- [ ] Define what counts as a topic/trend (hashtag, topic cluster, phrase or category).
- [ ] Define forecast horizon (for example coming weeks) and geographic/platform scope supported by data.
- [ ] Define input signals such as post volume and engagement time series.
- [ ] Confirm timestamps and observation coverage are sufficient.
- [ ] Build historical aggregation with reproducible windows.
- [ ] Establish simple forecasting baseline.
- [ ] Evaluate later-period forecasts against baseline.
- [ ] Add forecasting model only if data supports it.
- [ ] Generate forecast point and uncertainty range.
- [ ] Report volume/sample limitations and data freshness.
- [ ] Distinguish observed historical growth from forecast growth.
- [ ] Link trends to campaign topics and candidate creator content evidence.
- [ ] Persist trend run, data version, model version and evidence.

## 32. Campaign Auditor — anomaly assessment

- [ ] Define anomaly targets and limits; do not label anomalies as proven fraud.
- [ ] Build creator/post historical features.
- [ ] Add sensible rule-based checks as an initial transparent layer.
- [ ] Evaluate Isolation Forest/LOF or other methods only where sample size/features support them.
- [ ] Handle creators with small post histories separately.
- [ ] Return anomaly reason/evidence and data window.
- [ ] Return confidence/strength or review priority without implying certainty.
- [ ] Add false-positive review process.
- [ ] Add subgroup and threshold sensitivity checks.
- [ ] Record auditor version and evidence set.

## 33. Campaign Auditor — brand suitability

- [ ] Define brand brief fields needed for relevance assessment.
- [ ] Define supported suitability dimensions.
- [ ] Use available creator content/captions/categories only where permitted.
- [ ] Use embeddings or text classification with reproducible versioning where useful.
- [ ] Show supporting content examples/identifiers and source dates when permitted.
- [ ] Handle insufficient evidence as “unknown”, not automatically low suitability.
- [ ] Avoid unsupported demographic or sensitive-attribute inferences.
- [ ] Record fit score derivation and limitations.

## 34. Agent runtime and orchestration

- [ ] Define typed input/output contract for each agent.
- [ ] Define agent run IDs and persistent run records.
- [ ] Store model/tool versions and evidence references for every run.
- [ ] Add timeouts, retry policies and cancellation.
- [ ] Add partial failure states.
- [ ] Make agent outputs structured and machine-validatable.
- [ ] Keep numeric values sourced from data/model/manager assumptions, never LLM invention.
- [ ] Implement orchestrator to coordinate specialist outputs.
- [ ] Define disagreement resolution (for example, rising trend but high anomaly risk).
- [ ] Explain disagreement to the manager and show its effect on the portfolio.
- [ ] Make each agent independently testable.
- [ ] Show agent activity and evidence in Plan Studio without exposing irrelevant technical noise.

**Phase 7 exit criteria**

- [ ] Trend Scout produces evaluated forecasts or explicitly reports that forecasting is unavailable.
- [ ] Campaign Auditor returns evidence-backed review signals, not fraud accusations.
- [ ] Three agent services execute with typed outputs and stored evidence.
- [ ] Orchestrator handles disagreements and partial failures transparently.

---

# PHASE 8 — Campaign interpretation, optimization and Plan Studio

**Priority:** P1 / central product promise

## 35. Natural-language campaign brief

- [ ] Define structured campaign brief schema.
- [ ] Add LLM provider abstraction; do not tie core product logic to one provider.
- [ ] Extract goal, product/category, market, audience, budget, objective, creator preferences, exclusions and constraints.
- [ ] Keep user-entered budget as source of truth unless the user explicitly changes it.
- [ ] Return extracted fields with source text/provenance and confidence/ambiguity.
- [ ] Ask clarifying questions only when missing information would materially change the plan.
- [ ] Show editable interpretation before planning.
- [ ] Validate and normalize currency, numbers, units and Unicode input.
- [ ] Add prompt-injection and untrusted-content handling.
- [ ] Ensure LLM cannot create prediction values or cost facts.

## 36. Define the plan data contract

- [ ] Define plan input schema: campaign brief, candidate set, budget, constraints and objective.
- [ ] Define plan output schema: selected creators, posts/units, per-creator allocation, assumptions, expected outcomes, uncertainty, evidence references, model versions and constraints.
- [ ] Define hard feasibility constraints (budget cap, allowed creators, required/excluded categories, campaign constraints).
- [ ] Define objective and weighting policy (reach, engagement, fit, risk, uncertainty, diversity, or user-selected trade-offs).
- [ ] Record all objective weights and constraint assumptions with the plan.
- [ ] Reject infeasible input rather than silently exceeding budget.
- [ ] Use explicit simulated/assumed prices if no verified creator pricing is available.
- [ ] Define rounding and residual-budget policy.

## 37. Deterministic budget optimizer

- [ ] Implement optimizer independently of LLM reasoning.
- [ ] Use OR-Tools or an equivalent suitable solver.
- [ ] Define integer decision variables for creator/post quantities where needed.
- [ ] Enforce total spend ≤ budget.
- [ ] Enforce per-creator limits and campaign constraints.
- [ ] Account for creator predicted performance, brand fit, trend relevance, audit risk and uncertainty.
- [ ] Prevent double-counting of correlated outcomes where possible.
- [ ] Support objective selection (reach vs engagement vs balanced).
- [ ] Support minimum/maximum creator counts and mix constraints if requested.
- [ ] Return infeasibility explanation when constraints cannot all be met.
- [ ] Return allocation rationale and alternatives/trade-offs.
- [ ] Make optimizer deterministic/reproducible for identical inputs and versions.
- [ ] Unit-test budget, rounding, edge cases and infeasible constraints.

## 38. Plan Studio workflows

- [ ] Generate plan from campaign brief and selected/eligible creator pool.
- [ ] Display creator portfolio recommendations.
- [ ] Display allocations, post quantities, assumptions and remaining budget.
- [ ] Display predicted measurable outcomes with intervals and model versions.
- [ ] Display agent findings and disagreement resolution.
- [ ] Display why each creator was selected.
- [ ] Display what was given up / alternatives not selected.
- [ ] Display what could prove the plan wrong.
- [ ] Allow manager to include/exclude/replace creators.
- [ ] Allow budget changes and re-optimization.
- [ ] Allow objective/constraint revision.
- [ ] Support natural-language revision translated into validated structured changes.
- [ ] Show before/after comparison for every revision.
- [ ] Save a new plan version after every material revision.
- [ ] Support undo by creating/restoring a version, not mutating history invisibly.
- [ ] Persist evidence and model versions used for each plan.

**Phase 8 exit criteria**

- [ ] A manager can enter a brief and review the structured interpretation.
- [ ] Plan generation selects creators and allocates budget using actual evidence and deterministic optimization.
- [ ] Every number is linked to observed data, approved model output or labelled assumption.
- [ ] Budget feasibility is validated server-side.
- [ ] Manager can revise budget and creator selection and see a new saved plan version.

---

# PHASE 9 — Immutable versions, approval and reporting

**Priority:** P1/P3

## 39. Plan versioning

- [ ] Store plans separately from campaign metadata.
- [ ] Create immutable plan version records.
- [ ] Store parent version and revision reason.
- [ ] Store creator allocation rows per version.
- [ ] Store objective weights and constraints snapshot.
- [ ] Store dataset, evidence, model and agent-run versions.
- [ ] Store cost assumptions and simulation labels.
- [ ] Implement version list and diff API/UI.
- [ ] Prevent silent mutation of approved versions.
- [ ] Mark older versions as superseded where appropriate.

## 40. Approval lifecycle

- [ ] Define roles permitted to submit/approve/reject.
- [ ] Require approval to reference one exact immutable plan version.
- [ ] Validate budget and constraints at approval time.
- [ ] Block approval for invalid/stale evidence according to policy.
- [ ] Store approver, timestamp, decision and optional reason.
- [ ] Write immutable audit event.
- [ ] Prevent unauthorized self-approval if policy disallows it.
- [ ] Require a new plan version after changes to an approved plan.
- [ ] Re-enable the UI approval action only after all gates pass.

## 41. Reports and exports

- [ ] Add authorized tenant-scoped report access.
- [ ] Audit every export/download.
- [ ] Generate campaign plan summary.
- [ ] Generate allocation CSV.
- [ ] Generate JSON evidence/provenance export.
- [ ] Generate approval-ready PDF after plan/approval entities exist.
- [ ] Include plan version, approval details, data source, model version, assumptions, intervals and limitations.
- [ ] Distinguish expected/predicted outcomes from actual campaign results.
- [ ] Protect CSV exports from formula injection.
- [ ] Test missing records, unauthorized access and download headers.

**Phase 9 exit criteria**

- [ ] Manager can compare immutable plan versions.
- [ ] Authorized role can approve/reject one exact version.
- [ ] Approval is audited and cannot be silently altered.
- [ ] Reports/export are authorized, traceable and reproducible.

---

# PHASE 10 — Product-wide quality, accessibility and frontend integration

**Priority:** P1/P2

## 42. Functional integration tests

- [ ] Registration and login workflow.
- [ ] Organization creation and switching.
- [ ] Member invitation and role change.
- [ ] Tenant isolation across all major resources.
- [ ] Campaign create/read/edit/archive/restore.
- [ ] Creator browse/profile/shortlist/compare.
- [ ] Dataset review/import/activate/rollback/delete.
- [ ] Model train/evaluate/approve/deploy/rollback.
- [ ] Agent run success/partial/failure.
- [ ] Campaign brief parsing and confirmation.
- [ ] Plan generation and infeasible plan response.
- [ ] Budget reduction and creator replacement revision.
- [ ] Plan version comparison.
- [ ] Approval/rejection.
- [ ] Report/export authorization.

## 43. Browser acceptance and accessibility

- [ ] Add Playwright (or equivalent) browser tests.
- [ ] Test each primary page on desktop.
- [ ] Test tablet layout.
- [ ] Test mobile width, including 320px and 768px.
- [ ] Test keyboard-only navigation.
- [ ] Test visible focus states.
- [ ] Test semantic labels and screen-reader names.
- [ ] Test contrast and readable chart labels.
- [ ] Test touch target sizes.
- [ ] Test long tables, creator cards and horizontal overflow.
- [ ] Test empty, loading, success, partial and error states.
- [ ] Add shared loading/error boundaries and retry controls.
- [ ] Fix silent fetch failures, especially Overview.
- [ ] Remove duplicate legacy navigation after regression coverage.

## 44. Performance and reliability

- [ ] Add pagination to creators, posts, campaigns, reports and audit events.
- [ ] Move large aggregations into SQL/materialized summaries where appropriate.
- [ ] Add indexes based on query plans.
- [ ] Add caching only where freshness and tenant isolation are clear.
- [ ] Load-test imports and common browsing endpoints.
- [ ] Load-test optimizer and inference endpoints.
- [ ] Verify background jobs do not block request workers.
- [ ] Test process restart and worker restart recovery.
- [ ] Test failed database/object-storage/provider dependencies.
- [ ] Test concurrent campaign edits and import jobs.

---

# PHASE 11 — Deployment, release and challenge submission

**Priority:** P0/P1 for release

## 45. Deployment readiness

- [ ] Choose production frontend hosting.
- [ ] Choose backend hosting with persistent service/job worker support.
- [ ] Configure managed PostgreSQL.
- [ ] Configure object storage for datasets and model artifacts.
- [ ] Configure secrets through hosting secret manager.
- [ ] Configure HTTPS and allowed origins.
- [ ] Configure authentication callback URLs.
- [ ] Configure background worker and queue.
- [ ] Configure database backups and verify restore.
- [ ] Configure logs, error monitoring and alerts.
- [ ] Configure health checks and release rollback.
- [ ] Add staging environment separate from production.
- [ ] Run migrations safely during deployment.
- [ ] Confirm production fails closed if required configuration is missing.
- [ ] Do not deploy shared/public use until P0 security and data controls pass.

## 46. Final challenge deliverables

- [ ] GitHub repository with documented code.
- [ ] System architecture documentation.
- [ ] Reproducible setup and model-training instructions.
- [ ] Live web/mobile prototype that a non-technical manager can use.
- [ ] PDF report of up to five pages covering data, model, results and limitations.
- [ ] Two-minute demo video following a manager from an unclear goal to a confident decision.
- [ ] Demo uses anonymized creator identities.
- [ ] Demo clearly labels simulated pricing and any other simulated assumptions.
- [ ] Demo shows a real trained Influencer Intel model, not an LLM-only recommendation.
- [ ] Demo shows all three agents visibly affecting the plan.
- [ ] Demo shows a manager changing budget or creator selection and receiving a recomputed plan.
- [ ] Report includes the four required validation checks: later-post temporal test, two baselines, confidence-range calibration, and equal-budget comparison with most-followed creators.
- [ ] Report discloses where the model fails and where data is limited.
- [ ] Confirm submission deadline from the official launch announcement; the problem statement specifies 15 days after release but the PDF does not supply a specific calendar date.

---

# PART D — PRODUCT PAGE ACCEPTANCE CHECKLIST

Use this section to make sure the frontend becomes a working product, not just a collection of screens.

## 47. Authentication and onboarding

- [ ] Register, verify identity if required, log in and log out.
- [ ] Create an organization/workspace.
- [ ] Invite another user.
- [ ] Assign and change roles.
- [ ] Switch organizations.
- [ ] Show permission errors clearly.
- [ ] Recover from expired sessions.

## 48. Overview

- [ ] Campaign counts come from database records.
- [ ] Budget summaries are computed from persisted campaign/plan records.
- [ ] Pending approvals come from real approval records.
- [ ] Recent campaign cards link to correct tenant-owned records.
- [ ] Failed requests show recovery guidance.
- [ ] Empty state links to campaign creation.
- [ ] No fixed placeholder metrics imply functionality that does not exist.

## 49. Campaigns and campaign detail

- [ ] Create, view, edit, duplicate, archive and restore according to lifecycle policy.
- [ ] Search, filter, sort and paginate.
- [ ] Save state survives refresh and process restart.
- [ ] Concurrent updates are handled safely.
- [ ] Revisions show source interpretation and user confirmation.
- [ ] Campaign history is distinct from immutable investment-plan history.

## 50. Plan Studio

- [ ] Interpret a goal and budget into editable structured fields.
- [ ] Ask only material clarifying questions.
- [ ] Run and display the three agent results.
- [ ] Display evidence and limitations.
- [ ] Generate a feasible plan.
- [ ] Display selected creators and allocation.
- [ ] Display expected outcome intervals.
- [ ] Explain choices, trade-offs and failure risks.
- [ ] Support natural-language and structured revisions.
- [ ] Recompute from validated server-side inputs.
- [ ] Save and compare plan versions.
- [ ] Submit for approval and show status.

## 51. Creator Intelligence

- [ ] Browse and search creators from permitted imported data.
- [ ] Filter by supported category/platform/observed metrics.
- [ ] Open profile and inspect post history.
- [ ] See observed date, data window, sample size and source.
- [ ] Add/remove creator from campaign shortlist.
- [ ] Compare creators side by side.
- [ ] See prediction only when approved model supports the creator/task.
- [ ] See audit warnings as review signals, never unsupported accusations.

## 52. Trends

- [ ] Show historical measurements separately from forecasts.
- [ ] Show time window, sample count, data source and freshness.
- [ ] Show forecast horizon and uncertainty when forecast is available.
- [ ] Show unavailable/insufficient-data state when not.
- [ ] Link relevant trends to campaigns with evidence.

## 53. Reports

- [ ] List only tenant-authorized reports.
- [ ] Export only what the actor is allowed to access.
- [ ] Audit export events.
- [ ] Include exact plan version and evidence lineage.
- [ ] Separate predicted outcomes from actual results.
- [ ] Support PDF only after plan and approval data exist.

## 54. Model & Data

- [ ] Register and review data sources.
- [ ] Show import status and validation report.
- [ ] Show active dataset version.
- [ ] Show model candidate/evaluated/approved/deployed states.
- [ ] Show training and evaluation details.
- [ ] Allow authorized training job submission.
- [ ] Show job progress/failure/cancellation.
- [ ] Prevent unapproved model from inference.

## 55. Settings

- [ ] Update workspace details.
- [ ] Manage members and roles.
- [ ] Manage account/session settings.
- [ ] Manage configured integrations.
- [ ] Manage notifications.
- [ ] Manage approved AI settings/weights if exposed.
- [ ] View audit logs according to role.

---

# PART E — STRICT DEVELOPMENT ORDER: ONE STEP AT A TIME

## 56. The exact sequence we will follow together

| Step | Task | Must be completed before next step? |
|---|---|---|
| 1 | Freeze policies, lifecycle states, data rules and repo baseline | Yes |
| 2 | Authentication and organization model | Yes |
| 3 | Tenant authorization and isolation tests | Yes |
| 4 | PostgreSQL schema and migrations | Yes |
| 5 | Move campaigns and core persistence to repositories | Yes |
| 6 | Secure/harden API routes and add contract tests | Yes |
| 7 | Backup, restore, audit and operational basics | Yes |
| 8 | Dataset source review and safe import pipeline | Yes |
| 9 | Creator profiles, shortlist and comparison | Yes |
| 10 | Define prediction target and validate dataset suitability | Yes |
| 11 | Train/evaluate Influencer Intel against required baselines | Yes |
| 12 | Model registry, approval and inference endpoint | Yes |
| 13 | Trend Scout forecasting and evaluation | Yes |
| 14 | Campaign Auditor anomaly and suitability evidence | Yes |
| 15 | Agent runtime and orchestrator | Yes |
| 16 | Campaign brief interpretation | Yes |
| 17 | Deterministic budget optimizer | Yes |
| 18 | Plan Studio generation and revisions | Yes |
| 19 | Immutable plan versions and diffs | Yes |
| 20 | Approval lifecycle and audited exports | Yes |
| 21 | Browser, accessibility, reliability and performance testing | Yes |
| 22 | Staging deployment and restore drill | Yes |
| 23 | Production/release review and challenge deliverables | Final gate |

## 57. Rules for working with Codex on every step

- [ ] Before each step, ask Codex to inspect the relevant current code and documents.
- [ ] Give Codex only the current step's scope and acceptance criteria.
- [ ] Ask it to identify files it plans to change before broad refactoring.
- [ ] Require implementation, tests and documentation in the same step.
- [ ] Require Codex to report actual commands run and their results.
- [ ] Review the diff for unexpected deletions, broad rewrites, secrets or generated junk.
- [ ] Run the application and manually verify the workflow.
- [ ] Update this checklist and `docs/DEVELOPMENT_STATUS.md` with evidence.
- [ ] Commit the passing step to Git before proceeding.
- [ ] Do not let Codex mark an item complete without tests or a clear reason why it cannot be tested.
- [ ] If a step fails, fix it before adding the next layer.
- [ ] Never expose the current insecure local prototype for shared use with real data.

---

# PART F — WHAT TO DO NEXT

## 58. Current next step: Step 1 — Policies and baseline

Do **not** start with model training or new UI work yet. The audit recommends product/data policy first, followed by identity, tenant isolation and PostgreSQL.

### Step 1 task checklist

- [ ] Confirm the repository contains the two original specification files.
- [ ] Add the audit, missing-functionality and technical-risk documents under `docs/`.
- [ ] Add this master checklist under `docs/MASTER_CHECKLIST.md`.
- [ ] Inspect current Git status and create a clean baseline commit/tag.
- [ ] Back up existing local JSON datasets, campaign records and candidate model files.
- [ ] Write `docs/PRODUCT_AND_DATA_POLICIES.md` covering roles, campaign/plan states, dataset review, retention/deletion and evidence requirements.
- [ ] Write `docs/DECISIONS.md` or architecture decision records for major choices.
- [ ] Decide authentication provider and record why it is suitable.
- [ ] Decide PostgreSQL hosting/development approach and migration tool.
- [ ] Decide object storage approach for source files and model artifacts.
- [ ] Identify the first candidate dataset and begin license/provenance review; do not import it until approved.
- [ ] Review Step 1 documents and approve the schema/security design before coding Step 2.

### Codex prompt for Step 1

> Read `prompt.md`, `application_pages_and_functionalities.md`, `docs/PRODUCT_AUDIT.md`, `docs/MISSING_FUNCTIONALITY.md`, `docs/TECHNICAL_RISKS.md`, and `docs/MASTER_CHECKLIST.md` completely. Do not implement application features yet. Inspect the repository and Git status. Back up or document the location of the existing local prototype data; do not modify or delete it. Create `docs/PRODUCT_AND_DATA_POLICIES.md` defining organization roles, campaign/plan/dataset/model/agent lifecycle states, evidence and numeric provenance rules, data-source permission review, retention/deletion, and approval requirements. Create decision records for the proposed authentication provider, PostgreSQL/migration approach, and object storage. Identify any unresolved decisions that materially affect the schema. Update `docs/DEVELOPMENT_STATUS.md` and the master checklist with evidence. Do not claim a cloud service, permission, backup, or feature is configured unless it has actually been configured and tested. Stop after Step 1 and report the proposed decisions, risks, files changed, and acceptance status.

### Step 1 passes when

- [ ] The policies are complete and internally consistent.
- [ ] Database-affecting lifecycle decisions are documented.
- [ ] Existing prototype data is safely backed up.
- [ ] Authentication, database and storage choices are documented.
- [ ] No source dataset is treated as approved without review evidence.
- [ ] A clean baseline commit exists.

**After Step 1 passes, move to Step 2 only: authentication and organization membership.** Do not combine Step 2 with the full database migration or ML work.

---

# PART G — RELEASE BLOCKERS THAT MUST NEVER BE IGNORED

## 59. Hard release guardrails

- [!] Do not expose the current unauthenticated JSON-backed prototype to shared users or real sensitive data.
- [!] Do not allow cross-organization reads or writes.
- [!] Do not use a dataset for ingestion/training until its source, license and permitted use have been reviewed and approved.
- [!] Do not treat a user-entered permission statement as proof of rights.
- [!] Do not treat a candidate model artifact or training report as a production prediction model.
- [!] Do not allocate budget from unvalidated candidate predictions.
- [!] Do not present historical hashtag counts as future trend forecasts.
- [!] Do not present a descriptive outlier signal as proof of fraud.
- [!] Do not allow an LLM to invent views, engagement, prices, ROI or other numeric outcomes.
- [!] Do not approve a campaign without a specific immutable plan version, authorization policy, evidence lineage and audit event.
- [!] Do not claim backup/recovery is ready until a restore drill succeeds.
- [!] Do not claim the application is production-ready until tenant isolation, security, database, import, browser, accessibility and operational checks pass.

---

# 60. Overall progress summary

| Workstream | Current assessment |
|---|---|
| Challenge understanding and product direction | Done |
| Product/Codex specification documents | Created; verify committed in repository |
| Application page structure | Built, per user confirmation |
| Frontend business workflows | Partial; audit found untested and missing actions |
| Local prototype campaign/data functions | Partial; local JSON-backed |
| Authentication and organizations | Not implemented |
| Tenant isolation and RBAC | Not implemented |
| PostgreSQL and migrations | Not implemented |
| Data governance/approval gate | Not implemented |
| Safe production dataset import | Not implemented |
| Creator shortlist/comparison | Not implemented |
| Influencer Intel training code | Candidate code exists; model not trained/approved/deployed |
| Influencer Intel inference | Not implemented |
| Trend Scout | Historical counts exist; forecasting/agent not implemented |
| Campaign Auditor | Basic descriptive outlier signal exists; agent/audit workflow not implemented |
| Agent orchestration | Not implemented |
| Campaign optimizer | Not implemented |
| Plan versions and approval | Not implemented |
| Reporting | JSON/CSV exists in prototype; approved plan PDF absent |
| API/browser/accessibility tests | Incomplete |
| Monitoring, backups and deployment | Not configured/verified |
| Challenge submission package | Not completed |

**Our immediate next action is Step 1 in Part F. We will complete and verify one step at a time, update this checklist, and only then proceed to the next step.**
