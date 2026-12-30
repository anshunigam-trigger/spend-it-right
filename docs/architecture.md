# Architecture

## Current implementation

```mermaid
flowchart LR
  Manager[Campaign manager] --> UI[Next.js App Router UI]
  UI --> API[Next.js route handlers]
  API --> Validation[Request validation]
  Validation --> Store[Local JSON campaign store]
  UI --> Detail[Campaign detail route and revisions]
  Detail --> Store
  UI --> Import[Provenance-gated CSV import]
  Import --> Records[Pseudonymized local post records]
  Records --> Profiles[Creator profiles and observed topic windows]
  Records --> Train[Optional Python candidate training job]
  Train --> Eval[Chronological baseline and interval report]
```

The local app is a single Next.js application. Campaign routes validate and persist drafts, revisions, and snapshots. The data route requires provenance fields, validates CSV shape, rejects direct identity columns, and pseudonymizes IDs before storage. Creator and trend views aggregate observed local records. The optional Python training job creates a candidate artifact and chronological evaluation report; no inference endpoint uses that artifact. The local JSON file path can be set with `SPEND_IT_RIGHT_DATA_DIR`; its default is `data/local/`, which is ignored by Git.

## Planned product architecture

```mermaid
flowchart LR
  Manager --> Web[Next.js web app]
  Web --> API[FastAPI modular monolith]
  API --> Auth[Identity and organization access]
  API --> Campaigns[Campaign and plan services]
  Campaigns --> Orchestrator[Typed campaign orchestrator]
  Orchestrator --> Trend[Trend Scout]
  Orchestrator --> Intel[Influencer Intel model service]
  Orchestrator --> Auditor[Campaign Auditor]
  Orchestrator --> Optimizer[Deterministic allocation engine]
  API --> DB[(PostgreSQL)]
  Intel --> Artifacts[Versioned model artifacts and evaluation]
  Trend --> Evidence[(Provenance tracked public data)]
  Auditor --> Evidence
```

The product target is a modular monolith with explicit API, domain, data, and model boundaries. PostgreSQL and migrations will persist campaigns, agent runs, allocation assumptions, plan versions, and audit events. Python services will validate typed inputs and outputs. The LLM provider will only interpret language and explain evidence; it will not supply numeric predictions or optimization results.

## Data flow and trust boundaries

1. The browser submits a user brief and budget to an API boundary.
2. The API validates the input and stores the draft.
3. Future orchestration will normalize the brief, run versioned evidence services, then pass supported signals and explicit assumptions to a deterministic optimizer.
4. The saved plan will include the evidence/model/data versions and assumptions required to reproduce it.
5. The user reviews, revises, and approves the plan; the system does not commit spend or contact creators.

Authentication, tenant isolation, PostgreSQL persistence, model inference, trained trend forecasts, campaign-specific suitability policy, optimizer, approval permissions, and agent runs are not implemented. The campaign UI blocks approval because evidence-backed allocations are unavailable.
