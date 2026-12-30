# Feature status matrix

**Audit date:** 2026-12-30. Status describes this repository, not a target roadmap.

## Classification legend

- **Fully implemented and tested:** implementation exists and current automated tests exercise the important behavior.
- **Implemented but not tested:** implementation exists; no sufficient direct automated or browser test was found/run.
- **Partially implemented:** some of the feature exists but the user-facing workflow or production requirement is incomplete.
- **Mocked or hardcoded:** presentation uses a fixed value/label rather than a workflow-backed value. No fake creator metrics were found.
- **Not implemented:** no working implementation was found.

## Page and workflow inventory

| Feature | Status | Evidence / location | Current limits |
| --- | --- | --- | --- |
| Campaign input validation helpers | Fully implemented and tested | `lib/validation.ts`, `tests/campaigns.test.mjs` | API route-level tests still missing |
| Campaign local create/read/update helper behavior | Fully implemented and tested | `lib/campaigns.ts`, `tests/campaigns.test.mjs` | JSON file store only; not multi-user safe |
| Dashboard brief form and budget | Implemented but not tested | `app/page.tsx` | Browser flow/error/loading coverage absent |
| Dashboard campaign count/budget summary | Implemented but not tested | `app/page.tsx` | Depends on local campaigns and has no fetch loading/error UI |
| Dashboard plan status tile | Mocked or hardcoded | `app/page.tsx` | Fixed “Not configured” capability copy |
| Dashboard pending approvals tile | Mocked or hardcoded | `app/page.tsx` | Fixed zero; there is no approval subsystem |
| Dashboard recent campaign links | Implemented but not tested | `app/page.tsx` | Browser route verification absent |
| Campaign search and status tabs | Implemented but not tested | `app/campaigns/CampaignsList.tsx` | No server pagination/sort; browser test absent |
| Duplicate/archive actions | Fully implemented and tested at helper level | `lib/campaigns.ts`, `tests/campaigns.test.mjs`; UI in `CampaignsList.tsx` | API/UI path not tested; archive restore missing |
| Campaign edit form and objective selector | Implemented but not tested | `app/campaigns/[id]/CampaignDetailClient.tsx` | Server validation exists; UI test absent |
| Rule-based brief interpretation/revision | Partially implemented | `lib/campaigns.ts` | Keyword parser handles a small set of intents; not an LLM and no structured ambiguity review |
| Campaign version snapshots, undo | Fully implemented and tested at helper level | `lib/campaigns.ts`, `tests/campaigns.test.mjs` | No concurrent-edit protection; UI/API test absent |
| Campaign version comparison | Implemented but not tested | Detail page `<details>` comparison | Comparison fields are limited to budget/objective |
| Campaign detail CSV/JSON export | Implemented but not tested | Detail client `download()` | Client-generated; not separately unit/browser tested |
| Approve campaign/plan | Not implemented | Disabled button and evidence gate in detail client | No approval API, role, audit record, or plan to approve |
| Plan Studio | Partially implemented | `app/plan-studio/page.tsx` | Reads capability state and links to campaigns/data only |
| Creator profile aggregation | Fully implemented and tested at helper level | `lib/dataset.ts`, `tests/dataset.test.mjs` | Test uses a tiny synthetic test fixture; no browser/API test |
| Creator profile UI | Implemented but not tested | `app/creators/page.tsx`, `app/creators/[id]/page.tsx` | No search/filter/compare/shortlist |
| Creator shortlist | Not implemented | No shortlist model/control/API found | Blocks campaign creator selection |
| Historical hashtag trends | Implemented but not tested | `lib/dataset.ts`, `app/trends/page.tsx` | Descriptive 30-day windows only; no forecast |
| Dataset provenance and CSV import helper | Fully implemented and tested at helper level | `lib/dataset.ts`, `tests/dataset.test.mjs` | Permission assertion not independently verifiable; API/UI not tested |
| Dataset import API | Implemented but not tested | `app/api/data/route.ts` | No API test, auth, background job, or transactional multi-file write |
| Dataset removal helper/API | Implemented but not tested | `lib/dataset.ts`, `app/api/data/route.ts` | Destructive endpoint has no authentication; not called during audit |
| Candidate training code | Partially implemented | `ml/train.py`, `app/api/model/route.ts` | Not run on real permitted data; no serving endpoint or artifact governance |
| Model report read | Implemented but not tested | `lib/model.ts`, `/api/model` | File report only; no model registry |
| Reports JSON/CSV endpoint | Implemented but not tested | `app/api/reports/[id]/route.ts` | Exports campaign/evidence status, not plan/allocation; no auth/audit |
| Reports page | Implemented but not tested | `app/reports/page.tsx` | Browser download path not tested; PDF absent |
| Local search | Implemented but not tested | `components/GlobalSearch.tsx`, `app/search/page.tsx` | Searches saved campaigns/observed creators only |
| Settings page | Partially implemented | `app/settings/page.tsx` | Read-only status; no settings mutation, identity, or role management |
| Shared sidebar | Implemented but not tested | `components/WorkspaceSidebar.tsx`, `app/layout.tsx` | Browser/responsive/keyboard tests absent; legacy rail markup remains hidden |
| Organization create and authentication | Not implemented | No auth package/routes/schema | P0 before shared or production use |
| Tenant authorization and role policy | Not implemented | No middleware/session/org scope | P0 before shared or production use |
| PostgreSQL schema and migration system | Not implemented | No DB driver/ORM/migration files | P0 before SaaS workflows |
| Three specialist agents | Mocked or hardcoded | Static labels in campaign detail; descriptive code only | No orchestrator or independent agent runtime |
| Trend forecast | Not implemented | No trained forecast code/endpoint | Current trends are historical only |
| Creator outcome inference | Not implemented | No inference API/model load path | Training artifact does not affect product results |
| Portfolio allocation optimizer | Not implemented | No solver or allocation model | No predicted outcomes or budget allocation |

## Existing automated test coverage

| Test | Coverage | Gaps |
| --- | --- | --- |
| Campaign validation | Trimming, rounding, invalid short brief/zero budget | Missing max limits, malformed body, API response/status checks |
| Campaign lifecycle | Create/read/list, deterministic revision, undo, duplicate, archive, persisted JSON read | No restart process, concurrent writes, API handlers, approval, restore, or browser path |
| Dataset import | Small valid CSV, creator pseudonymization, aggregate count, trend counts, rejection of a sensitive column | No malformed/large/BOM/date/boundary cases, API multipart, deletion, failure recovery, model training, restart, or browser path |

No automated tests were found for React components, pages, responsive layouts, keyboard accessibility, API route handlers, reports, model routes, or end-to-end product workflows.
