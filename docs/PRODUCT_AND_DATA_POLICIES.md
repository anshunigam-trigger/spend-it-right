# Spend It Right — Product and Data Policies

**Effective stage:** Engineering baseline (Step 1)  
**Date:** 2026-12-31  
**Scope:** Organization access control, campaign/plan lifecycles, creator privacy, dataset governance, ML model promotion, audit logging, and numeric provenance across the Spend It Right SaaS platform.

---

## 1. Organization Roles

Every authenticated user acts within an explicit `organization_id` resolved from verified server-side session and membership records—never from client-supplied IDs.

| Role | Intent | Summary of Authority |
| --- | --- | --- |
| **Owner** | Organization proprietor / executive sponsor | Full organization control: manage billing/settings, transfer ownership, assign/revoke any role (including `Admin`), register/approve/delete datasets, approve/reject plans, and delete the organization. |
| **Admin** | Workspace & data governance administrator | Manage members (`Manager`, `Viewer`), invitations, workspace settings, dataset source reviews, dataset imports/deletions, model approvals/rollbacks, and audit log inspection. Cannot remove or demote the sole remaining `Owner`. |
| **Manager** | Brand marketing manager / campaign strategist | Create, edit, revise, archive, and restore campaigns; manage creator shortlists; trigger agent runs and plan generation; submit plans for approval; approve plans only where policy permits (see §2); export campaign reports. |
| **Viewer** | Stakeholder / auditor / read-only reviewer | Read-only access to organization campaigns, creator profiles, trends, plans, model evaluations, and permitted exports. Cannot mutate state, trigger jobs, import data, or approve plans. |

---

## 2. Organization Membership and Permissions

### Membership Rules
1. **Multi-organization support:** A single user account may belong to multiple organizations with an independent role in each.
2. **Invitations:** Only `Owner` and `Admin` can create or revoke invitations. Invitations must specify target email, role (`Admin`, `Manager`, or `Viewer`), single-use token hash, and expiration timestamp (default 7 days).
3. **Last-owner invariant:** The system must reject any mutation that removes, suspends, or demotes the last active `Owner` of an organization.
4. **Tenant isolation:** Every organization-owned record (campaigns, shortlists, datasets, imported posts, predictions, agent runs, plans, exports, audit logs) must be scoped by `organization_id` on every query and mutation. Cross-tenant reads and writes must fail closed (`403` or `404` per endpoint security policy).

### Role Permission Matrix

| Capability | Owner | Admin | Manager | Viewer |
| --- | --- | --- | --- | --- |
| View campaigns, plans, creators, trends, reports | Yes | Yes | Yes | Yes |
| Create / edit / revise / archive / restore campaigns | Yes | Yes | Yes | No |
| Manage campaign creator shortlists | Yes | Yes | Yes | No |
| Trigger agent runs & generate / revise plans | Yes | Yes | Yes | No |
| Submit a plan version for approval | Yes | Yes | Yes | No |
| Approve / reject a submitted plan version | Yes (not self-submitted) | Yes (not self-submitted) | Yes (peer only; cannot self-approve) | No |
| Export campaign / plan reports (JSON, CSV, PDF) | Yes | Yes | Yes | Permitted plans only |
| Register candidate dataset source | Yes | Yes | No | No |
| Approve / reject dataset source review | Yes | Yes | No | No |
| Import, activate, roll back, or delete dataset | Yes | Yes | No | No |
| Trigger model training / evaluation job | Yes | Yes | No | No |
| Promote (`Approved` → `Production`) / retire model | Yes | Yes | No | No |
| Manage members, roles, workspace settings, audit logs | Yes | Yes (`Manager`/`Viewer`) | No | No |
| Delete organization / transfer ownership | Yes | No | No | No |

> [!IMPORTANT]
> **Strict dual-control approval safeguard (Enforced):** The user who submits a plan version for approval **cannot self-approve** that exact version. An `Owner`, `Admin`, or another eligible peer reviewer in the same organization must review and approve/reject the submitted plan version.

---

## 3. Campaign Lifecycle

A **Campaign** represents the strategic container (brand goal, target constraints, budget envelope, and active workspace metadata), distinct from individual **Campaign Plan Versions**.

### States
1. **`Draft`**: Initial editable state when a brief and budget are entered. Brief fields, constraints, and shortlists can be updated freely.
2. **`Planning`**: Campaign has entered active agent evaluation, shortlist refinement, or plan generation/revision iterations.
3. **`Pending Approval`**: An associated immutable plan version has been formally submitted for sign-off. Campaign brief/budget fields lock while review is active (to prevent silent goal drift under a pending plan).
4. **`Approved`**: At least one immutable plan version has been explicitly approved by an authorized reviewer. The campaign record is locked against direct in-place mutation.
5. **`Archived`**: Soft-retired campaign hidden from active planning queues. Read-only and exportable for audit continuity.

### Allowed Transitions

| From | To | Trigger & Guardrail |
| --- | --- | --- |
| *(new)* | `Draft` | Created by `Manager`+ with validated brief and INR budget. |
| `Draft` | `Planning` | Shortlist added or first plan generation triggered. |
| `Planning` | `Draft` | Optional reset if all unsubmitted drafts are cleared. |
| `Planning` | `Pending Approval` | Exact generated/revised plan version submitted by `Manager`+. |
| `Pending Approval` | `Planning` | Plan rejected or recalled by submitter before approval. |
| `Pending Approval` | `Approved` | Exact submitted plan version approved by authorized role. |
| `Approved` | `Planning` | Reopened for revision; must leave prior approved plan version immutable and create a new draft plan version. |
| `Draft` / `Planning` / `Approved` | `Archived` | Archived by `Manager`+ (note: archiving an `Approved` campaign records an audit event and keeps approved plan history intact). |
| `Archived` | `Draft` | Restored by `Manager`+; if previously `Approved`, restoration lands in `Draft` / `Planning` requiring a fresh plan review rather than resuming active approval silently. |

---

## 4. Campaign Plan Lifecycle

A **Campaign Plan Version** is an **immutable snapshot** of selected creators, deliverable counts, allocated INR spend, assumed/verified rates, predicted outcomes with calibrated intervals, optimizer configuration/version, dataset version, model version, and agent run references.

### States
1. **`Draft`**: Unresolved candidate shell or manual shortlist before optimization runs.
2. **`Generated`**: Produced deterministically by the optimizer from validated brief constraints and agent outputs.
3. **`Revised`**: Created as a **new sequential immutable version** when a manager changes budget, objective weights, exclusions, or creator selections (storing `parent_plan_version_id`, diff summary, and revision reason).
4. **`Pending Approval`**: Submitted for review; target version passes server-side feasibility, budget cap (`allocated <= budget`), and freshness checks.
5. **`Approved`**: Formally signed off by an authorized approver. **Approval applies strictly to one immutable `plan_version_id`** and records `approver_user_id`, `approved_at`, decision note, and all linked evidence versions.
6. **`Rejected`**: Declined during review with mandatory reviewer reason; remains immutable in history.
7. **`Superseded`**: Automatically assigned to older `Generated`, `Revised`, or previously `Approved` versions when a newer version is generated/approved for the same campaign, preserving full lineage.

### Hard Rules
- **Immutability:** Once created (`Generated`, `Revised`, `Pending Approval`, `Approved`, `Rejected`, `Superseded`), a plan version's allocations, assumptions, and evidence links must never be overwritten in place.
- **No ungrounded approval:** A plan version cannot transition to `Pending Approval` or `Approved` if:
  - Total allocated spend exceeds campaign budget or violates hard constraints.
  - Required model/evidence checks are missing, unapproved, or expired beyond the staleness policy.
  - Simulated commercial assumptions lack explicit `simulated = true` labeling.
- **Undo semantics:** Clicking Undo restores prior inputs by writing a **new sequential plan version** (`parent_plan_version_id` pointing to the undone version), never by deleting audit history.

---

## 5. Creator Data Management and Anonymization

1. **Permitted sources only:** Only lawful public creator accounts or explicitly authorized partner datasets may enter the workspace. Private-account scraping, credential bypass, and automated creator outreach/contacting are strictly prohibited.
2. **Direct PII rejection:** CSV/API ingestion must reject direct personal identifiers including `username`, `user_name`, `handle`, `creator_handle`, `author_handle`, `ig_handle`, `social_handle`, `full_name`, `first_name`, `last_name`, `creator_name`, `author_name`, `name`, `email`, `email_address`, `phone`, `phone_number`, `mobile`, `address`, `profile_url`, and `account_url`.
3. **Longitudinal creator identity and pseudonymization strategy:**
   - **Direct PII stripping:** Source handles, display names, emails, phone numbers, addresses, and profile URLs are rejected before ingestion and never written to persistent storage.
   - **Mode 1 — Organization-scoped keyed HMAC-SHA256 (for longitudinal analysis when dataset license permits):** At the ingestion boundary, normalize `(platform, source_creator_id)` and compute `creator_pseudonym = HMAC-SHA256(org_hmac_secret, platform + ":" + normalized_source_creator_id)` using a 256-bit organization-scoped server-side key (`org_hmac_secret`) stored in secrets/key management (never in `creator_posts`, client bundles, logs, or exports). This preserves deterministic longitudinal linkage for a creator across incremental dataset imports **within one organization** while preventing rainbow-table handle reversal and preventing cross-organization correlation (`org_A_key != org_B_key`). Destroying `org_hmac_secret` upon organization deletion or source withdrawal permanently severs future linkability.
   - **Mode 2 — Per-import random salt (when dataset license prohibits longitudinal linkage):** Current local prototype behavior (`SHA-256(dataset_salt + ":" + source_creator_id)` with a random UUID salt discarded after import) remains mandatory whenever source terms disallow tracking across separate imports.
   - **Export & challenge anonymization:** Public reports, PDFs, and challenge submissions expose only opaque truncated identifiers (`Creator · <short_id>`) or report-local aliases (`Creator 01`), never source IDs, handles, or `org_hmac_secret`.
4. **No protected/sensitive attribute inference:** The platform must never infer or rank creators using ethnicity, religion, political affiliation, health status, sexual orientation, or unverified audience demographics.
5. **Challenge & export anonymization:** All challenge submissions, exported reports, and public demos must use anonymized creator identifiers (e.g., `Creator · <short_id>`), never real creator handles or names.
6. **Neutral anomaly language:** Unusual metric patterns (e.g., engagement spikes >5× creator median) must be presented as neutral review signals (`"Unusual pattern detected — review recommended"`), never as proof of fraud or misconduct.

---

## 6. Dataset Source Registration and Authorization Review

Publicly accessible social data is **not** automatically licensed for collection, storage, model training, or commercial planning.

### Registration & Review Gate
1. **Registration (`Pending Review`):** An `Owner` or `Admin` registers a candidate source with:
   - Dataset title and provider/owner name
   - Canonical source URL and retrieval date
   - License name / terms of service URL
   - Intended product uses (inspection, feature engineering, model training, evaluation, inference)
   - Redistribution and retention restrictions
   - Written permission / legal basis statement
2. **Human Authorization Review (`Approved` vs. `Rejected`):**
   - A self-attested form statement from an uploader is **never** proof of legal permission.
   - Before any dataset can enter active ingestion or ML training, a designated reviewer (`Owner`/`Admin` or legal/compliance lead) must verify license compatibility and record `reviewed_by`, `reviewed_at`, `review_decision`, and `usage_restrictions`.
   - Sources lacking verified training/use rights remain `Rejected` or `Research-Blocked` and cannot be selected for ingestion or training.

---

## 7. Dataset Import Approval and Deletion

### Dataset Version Lifecycle
`Pending Review` → `Approved` → `Importing` → `Active` | `Failed` → `Retired` | `Deleted`

1. **Staged validation:** Uploads (capped by configurable byte, row, column, and cell limits) are parsed with UTF-8/BOM handling, schema-validated, scanned for prohibited PII columns, and checked for timestamp/metric sanity in a staging table/prefix before activation.
2. **Atomic activation & rollback:** Only a fully validated import transitions to `Active`, switching the active pointer inside a database transaction. Failed imports leave the existing `Active` dataset and linked models intact. Prior versions move to `Retired` and may be rolled back if needed.
3. **Provenance & missingness preservation:** Every imported post row retains `dataset_version_id`, original `posted_at` vs. `observed_at` timestamps, and explicit nulls for absent fields (`views`, `followers_at_post`). Missing views must never be estimated from likes or followers.
4. **Takedown & deletion:** Deleting or withdrawing a dataset source must:
   - Remove staged/active `creator_posts`, `creator_metrics_snapshots`, and raw source files in object storage.
   - Cascade-invalidate or mark `Retired` any `model_versions`, `influencer_predictions`, and unapproved `campaign_plan_versions` derived solely from the deleted dataset.
   - Preserve `audit_logs` and anonymized summary metadata needed to record that deletion occurred and why.

---

## 8. Data Retention and Privacy Requirements

| Data Category | Retention Policy | Deletion / Access Rule |
| --- | --- | --- |
| **Organization, campaign, & plan records** | Retained while organization is active; soft-archived per lifecycle | Deleted/purged within 30 days of verified organization deletion request (subject to legal hold). |
| **Imported dataset files & post rows** | Retained only while source license remains valid and active | Immediately purgeable via dataset takedown; no silent retention after withdrawal. |
| **Model artifacts & evaluation reports** | Retained across version lineage for reproducibility | Candidate/retired artifacts tied to a withdrawn dataset must be quarantined/deleted per §7. |
| **Exported reports (JSON/CSV/PDF)** | Ephemeral generation or time-bounded storage | Access restricted to creator's organization; downloads audited; CSVs escaped against formula injection. |
| **Audit logs** | Append-only retention (minimum 1 year or workspace policy) | Immutable for all application users; must never contain API keys, auth tokens, passwords, or raw creator PII. |

**Untrusted content security:** Imported captions, hashtags, and creator text must be treated strictly as untrusted data—HTML/CSV-escaped on output and isolated from system instructions in LLM prompts to mitigate prompt injection.

---

## 9. Model Lifecycle

No model artifact may serve product recommendations or influence budget allocation until it completes the gated lifecycle:

`Training` → `Candidate` → `Evaluated` → `Approved` → `Production` → `Retired`

1. **`Training`**: Offline/background job initiated from an `Approved` + `Active` real-post dataset version. Demo/synthetic fixtures are strictly rejected (`demoData === true` must fail). Synchronous web-request training is disallowed in production.
2. **`Candidate`**: Trained artifact + feature schema + data hash + random seed + training window persisted to artifact storage. Cannot be called by inference or optimizer endpoints.
3. **`Evaluated`**: Must complete all four mandatory validation checks on held-out chronological test windows using strictly pre-publication features:
   - Temporal train/validation/test evaluation (disclosing any post-crawl fields such as late-recorded follower counts).
   - Comparison against **Baseline 1** (creator's own recent historical average) and **Baseline 2** (LLM prediction from identical pre-post inputs, or explicit documented unavailability).
   - Calibration check on prediction intervals (e.g., empirical test coverage of nominal 80% intervals and mean interval width).
   - Portfolio backtest comparing model-informed picks against a most-followed-creators baseline under identical budget and assumed prices.
4. **`Approved`**: Human reviewer (`Owner`/`Admin`) verifies evaluation metrics, leakage checks, subgroup/missingness limitations, and baseline value-add, explicitly approving the version for serving.
5. **`Production`**: Active serving model version referenced by `Influencer Intel` inference endpoints and Plan Studio. Multiple candidate/evaluated versions may coexist; at most one `Production` version per target/task scope is active per serving rule, with instant rollback to the prior `Approved` version.
6. **`Retired`**: Superseded or rolled-back model retained only for historical plan reproducibility; blocked from new inference requests unless explicitly rolled back to `Approved`.

---

## 10. Audit Logging Requirements

Every security-sensitive, governance, and planning action must emit an append-only audit record containing:
- `event_id` (UUID)
- `occurred_at` (UTC ISO-8601 timestamp)
- `organization_id` (nullable only for pre-org auth events)
- `actor_user_id` and `actor_role` (or `system_worker` for background jobs)
- `request_id` / `correlation_id`
- `action` (e.g., `auth.login`, `member.role_updated`, `dataset.approved`, `dataset.deleted`, `model.promoted`, `plan.generated`, `plan.approved`, `report.exported`)
- `resource_type` and `resource_id`
- `outcome` (`success` | `denied` | `failure`)
- `metadata` (JSON summary of diffs/versions/reason; **never** passwords, tokens, raw API keys, or PII)

Normal application roles (`Owner`, `Admin`, `Manager`, `Viewer`) may read audit logs according to role (`Owner`/`Admin` full org logs; `Manager` campaign-scoped history), and **no role may update or delete audit rows** through application APIs.

---

## 11. Distinction Between Observed, Predicted, and Simulated Information

Every numeric figure surfaced in APIs, UI screens, and exported reports must carry explicit provenance classification:

| Classification | Definition | Mandatory Labeling & Guardrails |
| --- | --- | --- |
| **Observed** | Directly measured in an imported, authorized source dataset (likes, comments, timestamps, views if present). | Must show dataset source, observation window/as-of date, and sample count. Missing fields remain `Unavailable` / null—never imputed silently. Historical 30-day counts are labeled **Historical Only**, never forecasts. |
| **Predicted** | Generated by an `Approved` / `Production` ML model or evaluated forecasting pipeline. | Must include point estimate, calibrated low-to-high range, target unit, model version, prediction timestamp, and data limitations. Never presented as guaranteed results or "ROI" without real conversion/revenue data. |
| **Simulated** | Assumed commercial inputs created for planning or evaluation (e.g., assumed creator deliverable fees in INR, simulated brand campaigns, demo workspace figures). | Must display a visible **`Simulated / Assumed`** label everywhere shown and in exports. Never mixed into ML training or evaluation metrics. |
| **Unavailable** | Required data, approved model, or inference service does not exist or lacks minimum history. | Must display an explicit unavailable/blocked state (`"Model not configured"`, `"Not supplied"`) rather than placeholder numbers or zeros implying real metrics. |

### LLM Numeric Grounding Rule
- An LLM may parse natural-language goals, translate user pushback into typed commands, summarize agent disagreements, and narrate plain-English justifications.
- **An LLM must never invent, estimate, or alter numeric predictions, historical counts, creator rates, or budget allocations.** All quantitative outputs must originate exclusively from database observations, approved ML artifacts, deterministic optimizer calculations, or explicit user/simulated inputs.
