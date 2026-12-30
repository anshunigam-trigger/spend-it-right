# Technical risks

**Audit date:** 2026-12-30

| Risk | Location / evidence | Impact | Priority | Mitigation |
| --- | --- | --- | --- | --- |
| Unauthenticated global data access and mutation | `app/api/**`; no middleware/session dependency | Critical confidentiality/integrity issue if app is exposed beyond one developer | P0 | Do not expose this prototype to shared users or real sensitive data; add auth and tenant policy before deployment |
| Local JSON concurrency and lost updates | `lib/campaigns.ts`, `lib/dataset.ts` | Concurrent server workers can race read/modify/write and overwrite updates | P0 | Replace file store with transactional PostgreSQL; add concurrent mutation tests |
| Dataset metadata/posts replacement is not atomic | `importDataset()` writes `dataset.json` and `posts.json` one after another | Crash can point metadata at incomplete/old post data or vice versa | P1 | Transactional import with staging/version pointer and rollback |
| Local disk is not shared/reliable in serverless or multi-instance deployment | `SPEND_IT_RIGHT_DATA_DIR` and local `data/local` | Instance loss, cold-start divergence, ephemeral storage, or inconsistent reads | P0 | Use managed DB/object storage and explicit backup/restore; keep prototype undeployed |
| Sensitive dataset use is self-attested | `/api/data` validates the form but does not verify license/access | Imported records may be used without a valid basis | P0 | Human/legal review and auditable source approval gate; enforce retention/deletion policy |
| No secrets or service boundary for identity | No auth, DB or provider service packages in `package.json` | No secure session, tenant context, secret lifecycle or production deployment surface | P0 | Adopt managed auth and server-only secret handling; threat-model callbacks, cookies and service credentials |
| Write and destructive routes lack CSRF/rate controls | Campaign POST/PATCH, dataset POST/DELETE and model POST have no identity/CSRF/rate limit | If hosted with cookies or exposed to network, unauthorized writes/resource exhaustion become possible | P0 | Auth first, same-site/CSRF protections, body limits, rate controls, audit and authorization tests |
| Model training route can consume server resources synchronously | `app/api/model/route.ts` launches Python with 120-second timeout and a 2 MB buffer | Request worker can be held for a long job; concurrent train jobs have no lock | P1 | Queue jobs, per-tenant quotas, cancellation and job states; isolate workers and cap input resources |
| Model report is not an inference contract | `ml/train.py`, `lib/model.ts`, `/api/model` | Candidate artifact can be confused with a deployed model; no serving schema/version/rollback | P1 | Separate training, approval, registry and inference states; gate any numeric UI on approved artifact and lineage |
| Evaluation may not generalize to creators/periods outside the sample | Training uses observed post histories and a global chronological split; no trained real report exists | Metrics can hide creator/platform/time subgroup failures or drift | P1 | Add leakage/subgroup/missingness analysis, creator-held-out robustness, baseline review and monitoring before claims |
| Keyword interpretation can silently misread briefs | `createCampaign()` and `interpretRevision()` in `lib/campaigns.ts` | Objective/audience/market/topics can be inaccurate; user may assume intent understanding | P1 | Mark extracted values as suggestions, show source text and require user confirmation; add supported-intent and ambiguity tests |
| Regex currency handling and encoding need boundary coverage | `parseCurrency()` and strings in `lib/campaigns.ts`; files contain UTF-8 currency/punctuation | Locale formats, malformed units and copy/paste Unicode may be misread; tests cover only a few inputs | P2 | Add strict locale-aware parser, reject ambiguity, and expand Unicode/number format tests |
| CSV parser/validation has limited adversarial coverage | `parseCsv()` in `lib/dataset.ts`; tests cover tiny valid CSV and one sensitive header | BOM, huge cells, malformed quoting, duplicate/ambiguous header aliases, formula-like fields, and unusual line endings are not covered | P1 | Harden with proven streaming CSV parser, byte/row/column/cell limits, fuzz tests, and deterministic validation errors |
| Aggregations are unindexed and unpaginated | `listCreators()`, `getCreator()`, `getTrendSnapshot()` in `lib/dataset.ts` | Memory and latency grow with every imported post; profile detail re-aggregates all creators | P2 | SQL indexes/materialized summaries and bounded pagination |
| Filesystem failures can escape route contracts | File reads/parses in `lib/campaigns.ts`, `lib/dataset.ts`, `lib/model.ts`; most GET handlers lack catch boundary | Corrupt or permission-denied local file can yield framework 500 with inconsistent UI | P2 | Add validated persistence layer and normalized errors; corrupt-file recovery and observability |
| No API/contract/browser integration tests | Only `tests/campaigns.test.mjs`, `tests/dataset.test.mjs` | High confidence in helpers does not establish UI/API workflow correctness | P1 | Add API and Playwright tests before changing persistence or shipping features |
| No accessibility/responsive verification | CSS breakpoints exist, but no browser tests or audit artifacts | Keyboard, screen reader, touch target, zoom and overflow defects may remain | P2 | Run automated accessibility checks plus manual keyboard and 320px/768px/desktop viewport tests |
| Duplicate hidden navigation remains in page markup | Root sidebar plus route-level legacy sidebars hidden in `app/brand-refresh.css` | Extra markup, future CSS drift, accessibility confusion if hide rule changes | P3 | Migrate pages to one shell in a separate regression-tested cleanup |
| Reports and exports do not have authorization/audit | `app/api/reports/[id]/route.ts`, client download in detail | Campaign briefs and source provenance may be exported without actor trace or access check | P0 | Scope export by authorized tenant/user; record immutable export audit event |
| No operational monitoring, backup, or deployment config | README states deployment is not configured | Failures, data loss, capacity and recovery are unknown | P0 | Establish production environment, structured logs/metrics, alerting, backup restore drills and release rollback |

## Data integrity notes

- Atomic rename is used per JSON file, but a campaign read-modify-write has no lock or compare-and-swap. Two simultaneous edits can both succeed while one is lost.
- Dataset-specific IDs are salted with a random UUID on each import. This avoids retaining direct input IDs but means reimported versions cannot link the same creator keys; the salt itself is not persisted. Confirm this matches desired longitudinal identity semantics before productizing.
- The dataset deletion helper removes dataset metadata, post records, and model files. No tenant distinction exists, so this is global deletion for the local workspace.
- No database constraints can currently enforce campaign status transitions, version uniqueness, ownership, or valid references because there are no relational records.

## Release guardrails

1. Do not put this local JSON-backed build on a public/shared deployment with real campaign or creator data.
2. Do not call candidate model metrics “predictions” in product outputs or make creator allocations from them.
3. Keep plan approval disabled until authenticated role policy, a specific immutable plan version, evidence lineage, and audit events exist.
4. Keep the user-permission statement separate from verified dataset authorization; an entered statement is not proof of rights.
