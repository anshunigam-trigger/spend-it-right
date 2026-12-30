# API contracts

All routes currently run in the Next.js Node runtime and use the local JSON store. They are development-only and have no identity or organization authorization yet.

## Campaigns

- `GET /api/campaigns` → `{ campaigns: Campaign[] }`
- `POST /api/campaigns` with `{ brief, budgetInr }` → `201 { campaign }`; brief length is 12–2,000 characters and budget is INR 1–1,000,000,000.
- `GET /api/campaigns/:id` → `{ campaign }` or `404 { error }`.
- `PATCH /api/campaigns/:id` supports editable campaign fields, `{ command }` for deterministic budget/objective/constraint edits, or `{ action: "undo" }`. Each successful change saves a version snapshot. Unsupported commands return `422` with a user-readable explanation.
- `PATCH /api/campaigns/:id` also supports `{ action: "duplicate" }` and `{ action: "archive" }`.

## Dataset

- `GET /api/data` → `{ dataset: DatasetInfo | null }`.
- `POST /api/data` with multipart fields `title`, `sourceUrl`, `license`, `permissionStatement`, `permissionConfirmed=yes`, and `file` → `201 { dataset }` after schema validation and pseudonymization.
- `DELETE /api/data` removes the local dataset and transformed post records.

## Read-only evidence views

- `GET /api/creators` → imported dataset provenance and creator summaries computed from observed post records.
- `GET /api/creators/:id` → anonymized profile, recent observed posts, and neutral review signals.
- `GET /api/trends` → dataset provenance and historical hashtag-window counts. It does not return a forecast.
- `GET /api/model` → latest candidate evaluation report or `null`.
- `POST /api/model` → runs `ml/train.py` against local imported data and returns a chronological evaluation report. It does not deploy the artifact or enable inference.
- `GET /api/reports/:id?format=json|csv` → downloads a decision record, campaign versions, evidence provenance/status, and limitations. No allocation or predicted outcome is included.

## Campaign shape

Campaign records contain a user brief, manager-supplied budget, inferred/editable objective, audience/market/platform/topic fields, explicit constraints, status, and local version snapshots. They do not contain creator allocations or outcome predictions because the model and optimizer are not implemented.
