# Implementation plan

## Repository baseline

The repository began empty except for `prompt.md`. There was no framework, package manager lockfile, tests, environment configuration, or existing application code. Node.js 24 and npm 11 are available. The specification recommends Next.js App Router, strict TypeScript, FastAPI, and PostgreSQL.

## Milestones

| Milestone | Status | Scope / exit criteria |
| --- | --- | --- |
| 0. Baseline and product foundation | Complete for local prototype | Next.js/TypeScript, quality commands, environment template, responsive shared visual system and honest feature states. |
| 1. Campaign draft and revision workflow | Implemented locally | Natural-language brief, editable interpretation, local persistence, list/search/status, duplicate/archive, typed and supported keyword revision, undo, comparison, and JSON/CSV exports. |
| 2. Data evidence foundation | Import and descriptive views implemented; permissions still require team review | Provenance form, CSV validation, identifier rejection/pseudonymization, data coverage, creator profiles, and historical hashtag counts. No source dataset is bundled. |
| 3. Influencer Intel | Training pipeline implemented; not runnable here or deployable yet | Leakage-safe historical feature generation, chronological split, recent-average baseline, interval calibration, artifact and report code. Requires authorized data and Python ML packages; no model has been trained. |
| 4. Trend Scout and Campaign Auditor | Partial descriptive signals only | Topic counts and neutral within-creator outlier review signals exist. Forecasting and campaign-specific suitability policies remain unimplemented. |
| 5. Orchestration and allocation | Not implemented | Typed multi-agent orchestration, trained inference integration, deterministic budget optimizer and recommendation revisions remain blocked on evidence/inference services. |
| 6. Product completion and release | In progress | Creator and trend views, reports, search, campaign lifecycle, and Model & Data exist. Authentication, settings/roles, PDF, accessibility audit, tenant isolation, PostgreSQL, monitoring, and deployment remain outstanding. |

## Current slice

- Responsive workspace shell with an explicit Demo workspace label.
- Manual campaign brief entry and INR budget input.
- Server-side request validation and local durable JSON storage, configurable through `SPEND_IT_RIGHT_DATA_DIR`.
- Campaign search/filter, duplicate/archive, edit/revise, undo/version comparison, and JSON/CSV exports.
- Objective label is a simple keyword heuristic. It is not presented as an LLM result.
- Dataset import captures user-supplied provenance and permission statement, rejects direct identifiers, and pseudonymizes IDs before local storage.
- Creator detail pages and historical hashtag snapshots report only observed source values; no prediction or trend forecast is shown.
- A candidate training script uses only imported rows, previous-post features, chronological test windows, recent-average baselines, and validation-calibrated intervals. It has not been run on real data and does not serve predictions.

## Known risks and next work

- JSON-file persistence is suitable only for a single local developer process. It has no multi-process transaction safety, user authentication, organization isolation, or production backup guarantees. Replace it with the specified PostgreSQL service before shared or production use.
- Dataset source/access terms must be reviewed by the team. The importer records a user assertion but cannot verify legal permission itself.
- No trained model, model evaluation on real data, trend forecast, or optimized plan exists. Do not display those as available.
- Authentication, PostgreSQL persistence, tenant isolation, and organization roles are not implemented. Local storage is not appropriate for shared or production use.
- The API currently runs in the Next.js Node runtime; the specified FastAPI service boundary is a later milestone.

## Completion criteria

Each milestone must have a reproducible setup, documented implemented/planned boundaries, and tests appropriate to its user journey. Model and agent claims require reproducible evidence and provenance. Do not promote simulated values as observed data.
