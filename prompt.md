# Codex Build Specification — Spend It Right

> **Project type:** Production-minded SaaS product for creator campaign planning and investment decisions  
> **Working name:** Spend It Right  
> **Primary users:** Brand marketing teams, agencies, and campaign managers  
> **Product feel:** A polished creator-economy SaaS platform, with rich creator profiles and a clear campaign workspace—not a generic analytics dashboard or a hackathon chatbot.

---

## 0. Instructions to Codex — read this first

You are the senior product engineer, software architect, ML engineer, and product designer responsible for building **Spend It Right** as a coherent, maintainable product.

Do not treat this as a disposable hackathon prototype. Build a strong product foundation with clear boundaries, reliable workflows, reproducible ML, thoughtful UX, security, tests, documentation, and deployment readiness. The result must be usable by a non-technical brand manager and understandable to a future engineering team.

### How to work

1. **Inspect the existing repository before changing anything.** Identify the current framework, package manager, code conventions, existing components, tests, environment configuration, and unfinished work. Preserve useful existing code. Do not overwrite working parts just to impose a new structure.
2. If the repository is empty, create the application using the stack below. If it already contains a suitable stack, adapt the architecture without unnecessary rewrites.
3. Write a short implementation plan in `docs/implementation-plan.md`, then execute it. Do not stop after producing a plan or scaffolding.
4. Work in small, testable vertical slices. After each meaningful slice, run relevant linting, type checks, tests, and builds; fix failures before moving on.
5. Prefer complete, working end-to-end functionality over a large collection of disconnected placeholder screens.
6. Make reasonable engineering decisions without asking the user questions for details that can be safely inferred. Ask only if a genuine blocker requires a decision that cannot be inferred.
7. Do not claim a feature is complete unless it is implemented and tested. Do not claim a model is trained, a dataset is real, an integration works, or a deployment is live unless that has been verified.
8. Do not fabricate creator records, social metrics, predictions, trend growth, model accuracy, audience demographics, or campaign results. Demo fixtures must be clearly labeled **Demo data** and must never be presented as real model output.
9. Never put API keys, credentials, private tokens, or secrets in source control or client-side code. Use environment variables and provide `.env.example` with safe placeholders only.
10. Use current official documentation when choosing or configuring libraries. Pin compatible dependencies and avoid unnecessary packages.
11. Keep a `README.md` current with setup, architecture, commands, environment variables, data setup, model training, tests, and deployment.
12. Do not leave dead links, inert buttons, fake toggles, empty navigation items, or controls that look interactive but do nothing. Hide unfinished features or label them clearly as planned.
13. Do not use a language model as a substitute for deterministic calculations, optimization, or the required trained prediction model.
14. Never scrape private accounts, bypass platform restrictions, or contact creators. Use lawful public data or data provided with appropriate permission.

### Definition of done

A feature is done only when its UI, API, validation, persistence (where applicable), loading/error/empty states, authorization, and tests are complete. A workflow is done only when it can be followed from the user interface through the backend and back with consistent, persisted results.

---

## 1. Product vision

Spend It Right is an AI-native creator campaign planning and investment platform. A brand manager describes a campaign in natural language and provides a budget. The platform evaluates creators and content opportunities, predicts likely post performance using a model trained on real historical posts, audits data quality and brand suitability, and proposes an explainable allocation of the budget.

The manager can question or revise the recommendation in plain language—for example:

- “Why did you choose this creator?”
- “Remove this creator and show me the next-best option.”
- “Cut the budget to ₹6,00,000.”
- “Prioritize engagement instead of reach.”
- “Use more emerging creators and reduce concentration risk.”

The system recalculates the plan, shows what changed, and explains the trade-offs. The manager remains in control and must explicitly approve a plan before it is considered approved.

### Product promise

**Turn a campaign goal and a budget into a transparent, evidence-backed creator investment plan.**

The product is not merely a creator directory, influencer search engine, social listening dashboard, or chatbot. Its central workflow is decision-making: who to back, how much to spend, what to expect, why the plan makes sense, and what could prove it wrong.

### Primary product user

The primary decision-maker is a **brand or agency campaign manager**, as described in the supplied EnCode / Live2.ai problem statement. The visual language should feel native to the creator economy: creator identities, content previews, niche tags, campaign cards, social performance context, and polished creator profile pages.

A future creator-facing portal may allow creators to claim profiles, connect authorized analytics, manage media kits, and respond to campaign invitations. Do not let this secondary portal distract from the core brand-side planning workflow. In the first product release, build only creator-facing functionality that can be supported with real data and a clear permission model.

---

## 2. Requirements derived from the problem statement

Treat these as core product requirements, not optional enhancements:

1. A manager can describe a campaign goal in one or two natural-language sentences without first completing a complex filter form.
2. The system infers relevant topics, creator/content characteristics, campaign objective, and constraints. It asks a follow-up question only when the answer could materially change the plan.
3. The platform uses **three specialist agents** behind one unified experience:
   - **Trend Scout:** forecasts topics likely to grow in the coming weeks.
   - **Influencer Intel:** predicts how a creator’s next posts may perform compared with their usual content, and provides a low-to-high prediction range.
   - **Campaign Auditor:** identifies unusual metric patterns and evaluates content/creator suitability for the brand.
4. **Influencer Intel must use a model trained or fine-tuned by the team on real posts with real observed results. Prompting an LLM alone does not satisfy this requirement.**
5. The three agent outputs must visibly influence the final recommendation. They must not simply produce three disconnected reports.
6. The platform recommends creators, a number of posts or deliverables, a spend amount, and measurable expected outcomes such as views or engagement—only where the data supports those metrics.
7. The plan explains why each creator was selected, what alternatives or opportunities were given up, how certain the estimates are, and what evidence could invalidate the recommendation.
8. The manager can challenge the recommendation and revise the campaign objective, budget, or creator constraints in plain language. The plan must be recalculated using the new constraints.
9. The default demonstration budget may be **₹10,00,000**, but all amounts must be configurable and use INR formatting by default.
10. Live2.ai does not provide a dataset. The team must use public data it is allowed to use and document the source.
11. Train and test the prediction model on real posts with real outcomes. Creator prices, brands, and campaigns may be simulated, but simulated values must be labeled as such.
12. Older or partial data is acceptable. A past timestamp may be treated as the planning “present” in a reproducible historical simulation.
13. Use an LLM for language understanding, reasoning, and conversation—not for inventing quantitative results. Every displayed number must trace to a dataset, model output, calculation, optimizer, or explicitly labeled user-supplied/simulated assumption.
14. Use only public creator accounts in submitted research outputs, anonymize creator names in reports and demo materials, and do not contact creators. Suspicious metrics are review signals, not accusations.
15. The final product should be reproducible and include a working web interface, documented source repository, system design, evaluation report, and a concise demo path.

---

## 3. Product principles

- **Evidence before fluency:** a precise, qualified answer is better than a confident invented answer.
- **One coherent recommendation:** the manager should see one clear decision, with specialist evidence available on demand.
- **Human approval:** AI may prepare and revise a plan; it must not commit spend or contact creators.
- **Explainability by default:** every recommendation should expose its main drivers, assumptions, uncertainty, and risk flags.
- **Respect data limits:** missing views, reach, audience demographics, or sponsorship outcomes must remain missing—not be inferred and presented as observed facts.
- **No false precision:** use ranges and confidence labels when appropriate. Make the source and date of the data visible.
- **Product quality:** accessible, responsive, fast, secure, and consistent across the complete workflow.
- **Configurable decision logic:** weights, constraints, and assumptions should be explicit, versioned, and visible to authorized users.
- **Privacy and fairness:** do not infer sensitive personal attributes or use protected traits for creator ranking. Avoid penalizing creators just because a field is unavailable.

---

## 4. Core user journeys

### Journey A — Create a campaign and receive a first plan

1. User signs in and enters an organization workspace.
2. User selects **New campaign**.
3. User enters a sentence or two, for example:  
   “We are launching an affordable sunscreen for Indian college students. We have ₹10 lakh. We want credible beauty and lifestyle creators, strong engagement, and broad reach without relying only on celebrity accounts.”
4. The brief parser extracts a typed campaign brief and displays a concise interpretation:
   - objective (reach, engagement, conversions if supported, or a weighted combination),
   - brand/category and product context,
   - target market/region if explicitly supplied,
   - audience description in non-sensitive, campaign-relevant terms,
   - topics and content formats,
   - budget and currency,
   - exclusions and preferences,
   - missing details that could materially affect the plan.
5. User can edit the extracted brief in a lightweight review step. Do not force the user through a long wizard.
6. The orchestrator runs Trend Scout, Influencer Intel, and Campaign Auditor.
7. The optimizer selects a diversified creator portfolio and allocates the budget subject to constraints.
8. The interface shows one recommendation with total spend, estimated outcomes, uncertainty, creator rationale, agent evidence, risks, and trade-offs.
9. User saves the plan as a draft.

### Journey B — Inspect a creator recommendation

1. User opens a creator recommendation card.
2. A detailed creator profile shows available public/authorized information, niche, content examples, historical performance, predicted performance range, model version, data recency, brand fit, audit findings, and price assumptions.
3. User can inspect which features drove the prediction and why the creator fits or does not fit the campaign.
4. Missing or low-confidence information is explicit.

### Journey C — Challenge and revise a plan

1. User enters a natural-language instruction or edits a structured constraint.
2. The LLM converts the instruction into a typed revision command. It does not invent calculations.
3. Backend validates the command and applies it to the current campaign state.
4. Agent outputs are rerun only where the new information changes their inputs. Otherwise, reuse valid, versioned results.
5. Optimizer recalculates the plan.
6. UI displays a before/after comparison: added/removed creators, changed post counts, budget deltas, expected outcome deltas, and changed risk/uncertainty.
7. User can undo the change or save a new version.

### Journey D — Review model and campaign evidence

1. Authorized user opens **Model & data quality**.
2. User sees dataset provenance, feature availability, model version, training window, test window, evaluation metrics, baseline comparisons, prediction interval calibration, and known limitations.
3. User can distinguish historical observed metrics from model predictions and simulated commercial assumptions.

### Journey E — Approve and export a plan

1. Manager reviews the full plan, assumptions, risk flags, budget, and uncertainty.
2. Manager explicitly approves it.
3. System records approval, user, timestamp, plan version, model version, and decision assumptions.
4. User can export a shareable PDF/CSV summary. Export must preserve source labels, simulated labels, ranges, and caveats.

---

## 5. Information architecture and frontend requirements

Build a responsive SaaS application with a clear navigation system. The core product should feel like a modern creator-economy platform—not a generic admin template.

### Main navigation

- **Overview** — active campaigns, drafts, recent recommendations, aggregate spend and model status.
- **Campaigns** — campaign list, status, budget, objective, owner, last updated.
- **Plan Studio** — the main AI-assisted campaign planning workspace.
- **Creator Intelligence** — creator profiles and the creators considered in saved/recommended portfolios. This is not a generic searchable influencer directory in the MVP.
- **Trends** — topic forecasts and evidence used by campaigns.
- **Model & Data** — dataset health, trained model versions, evaluation, and provenance.
- **Reports** — approved plans, exports, experiment/evaluation reports.
- **Settings** — organization, members, permissions, integrations, and account preferences.

### Required pages

#### 5.1 Sign-in and workspace entry

- Secure authentication using a supported auth provider or a well-structured auth solution.
- Organization/workspace context.
- No insecure hard-coded production credentials.
- A local demo mode may exist for development, but it must be clearly separated from production auth and disabled by default in production.

#### 5.2 Overview

- Welcome header and organization/workspace selector.
- Primary CTA: **Create campaign**.
- Campaign cards with status and budget progress.
- Recent AI plans and revision history.
- Model/data freshness indicator.
- A concise “what needs attention” area for stale data, low-confidence predictions, or failed jobs.
- Do not display arbitrary KPI numbers. All metrics must be derived from persisted records or clearly identified demo fixtures.

#### 5.3 Campaign list and detail

- Filter by status, owner, objective, and date.
- Campaign rows/cards show name, goal, budget, planned spend, status, and last updated.
- Campaign detail has overview, plan versions, creator portfolio, agent evidence, assumptions, activity/audit history, and exports.

#### 5.4 Plan Studio — highest-priority screen

This is the signature workflow. It should feel like working with a capable campaign strategist.

Layout guidance:
- Clear campaign brief header with editable goal and budget.
- A conversational instruction area that supports natural-language revisions, but is not the entire product.
- Main recommendation/portfolio area with selected creators, allocation, post count, estimated outcomes, and confidence ranges.
- Side panel or expandable sections for “Why this plan?”, “Trade-offs”, “Risks”, and “What could prove this wrong?”.
- An agent activity/evidence view showing the contribution of Trend Scout, Influencer Intel, and Campaign Auditor without exposing confusing technical logs to ordinary managers.
- Before/after comparison when a plan is revised.
- Explicit **Save draft**, **Recalculate**, **Undo**, and **Approve plan** actions with correct state transitions.

#### 5.5 Creator profile / creator detail

Make creator identity and content feel first-class:
- Profile image/avatar only when a lawful source provides it; otherwise use a neutral initials placeholder.
- Display name in the operational UI if allowed by data use; anonymous IDs in research submissions and reports.
- Niche/category tags and content examples where licensing permits.
- Available follower count with an “as of” date.
- Historical post performance distribution—not just a vanity follower count.
- Predicted next-post outcomes shown as ranges, with prediction timestamp and model version.
- Engagement metrics only when their denominators and definitions are valid.
- Brand fit rationale and topic relevance.
- Campaign Auditor flags with neutral language such as “unusual pattern to review”; never label someone a fraudster based solely on anomaly detection.
- Data coverage and missing fields.
- Simulated rate card clearly marked **Assumed price — simulated** unless a reliable, permissioned price source exists.

#### 5.6 Trends

- Topic list and forecast charts.
- Forecast horizon and data window.
- Historical observations separated from forecast values.
- Forecast interval or confidence label.
- Evidence: post counts, engagement history, keyword/topic definition, source and last updated.
- Clear warning when a topic has too little history for a reliable forecast.

#### 5.7 Model & Data

- Dataset source/provenance and license/terms status.
- Data schema and row counts only from actual loaded datasets.
- Data quality and missingness.
- Model card: model type, training date, data window, features, target, version, evaluation, known limitations.
- Temporal train/validation/test window details.
- Baseline results and calibration/coverage.
- “Not trained” / “Dataset unavailable” state rather than fabricated model metrics.

#### 5.8 Reports and exports

- Campaign plan summary.
- Budget allocation.
- Predicted outcomes with ranges.
- Creator recommendation rationale.
- Agent evidence summary.
- Assumptions, data sources, model version, and limitations.
- Exported reports must anonymize creator identities when used for challenge submission/public research.

### Design direction

Create a cohesive, recognizable visual identity for a serious creator-economy SaaS product.

Preferred direction:
- **Light-first SaaS workspace** with a refined warm-neutral canvas, ink/navy typography, and a restrained violet/cyan accent system. An optional dark theme is welcome if it can be completed consistently.
- Editorial typography, strong hierarchy, generous whitespace, compact but readable data density, crisp tables, polished charts, and beautiful creator cards.
- Creator content thumbnails and profile details should make the interface feel native to the creator economy.
- Use a consistent 8-point spacing system, reusable design tokens, and a defined typography/color/radius/shadow scale.
- Include thoughtful skeletons, empty states, loading feedback, error handling, and responsive layouts.
- Use motion sparingly for transitions and state changes. Respect reduced-motion preferences.
- Use accessible contrast, keyboard navigation, semantic HTML, visible focus states, labels, and screen-reader descriptions.

Avoid:
- Generic AI gradients/glows on every surface.
- Excessive glassmorphism, neon, floating blobs, or decorative animations.
- A generic admin dashboard with charts that do not answer a decision question.
- Fake profile photos, fake social logos, made-up engagement figures, or random “AI confidence” percentages.
- Overly dense tables as the only way to explore creator recommendations.
- A chat-only interface.
- Inert buttons and decorative controls that imply functionality that does not exist.

### Reusable frontend components

At minimum, establish reusable components for:
- App shell, navigation, breadcrumbs, workspace switcher, and page header.
- Campaign status and objective badges.
- Campaign brief editor and natural-language revision composer.
- Creator recommendation card and creator profile header.
- Metric card with provenance/tooltip and observed-vs-predicted state.
- Prediction range visualization.
- Budget allocation chart and allocation row.
- Agent evidence card and audit/risk notice.
- Trend forecast chart.
- Plan comparison/diff view.
- Data source and model version labels.
- Empty, loading, error, and permission-denied states.

---

## 6. AI and agent architecture

Use one orchestration layer and three specialist agents. Keep each agent independently testable and make its output a typed, validated object.

### 6.1 Campaign Orchestrator

Responsibilities:
- Parse natural-language campaign goals into a typed campaign brief.
- Detect missing fields and decide whether a clarification is material.
- Coordinate agent execution and collect structured outputs.
- Validate that every numeric recommendation has a traceable source.
- Combine agent evidence with the optimizer output.
- Convert user revisions into validated commands.
- Generate explanations using facts returned by models, data, and deterministic code.

The LLM should never directly choose arbitrary numeric allocations or invent expected reach. It may propose an intent/constraint representation; deterministic services validate and execute it.

Example brief schema:

```json
{
  "campaign_name": "Sunscreen launch",
  "brand_category": "beauty / skincare",
  "product_context": "affordable sunscreen",
  "objective_weights": {
    "reach": 0.5,
    "engagement": 0.5
  },
  "budget": {
    "amount": 1000000,
    "currency": "INR"
  },
  "market": "India",
  "audience_description": "college students",
  "preferred_topics": ["sunscreen", "skincare routines"],
  "preferred_creator_categories": ["beauty", "lifestyle"],
  "creator_preferences": ["authentic engagement", "portfolio diversity"],
  "exclusions": [],
  "constraints": {
    "max_budget_share_per_creator": null,
    "min_creator_count": null,
    "max_creator_count": null
  }
}
```

This is an example schema, not a hard-coded campaign. Use strict validation and sensible defaults. Store the original user brief alongside the parsed representation.

### 6.2 Agent 1 — Trend Scout

**Purpose:** Estimate which topics are gaining or losing momentum over the chosen forecast horizon.

Candidate input features:
- Topic/hashtag/keyword definition.
- Post count over consistent time buckets.
- Engagement aggregates over time, where valid.
- Posting velocity and change in velocity.
- Seasonality and calendar effects where enough history exists.
- Content category and campaign relevance.

Recommended progression:
1. Implement a transparent baseline (moving average, seasonal-naive, or exponential smoothing).
2. Evaluate a more capable model only if the dataset supports it (for example, Prophet or a tree-based model with lag features).
3. Compare forecasts against the baseline using a time-based holdout.
4. Return forecast values, horizon, interval/uncertainty, training window, observations count, and caveats.

The agent may be simpler than Influencer Intel, but its values still must derive from actual data and a reproducible method. Do not present a topic as “trending” because an LLM says so.

Suggested output:

```json
{
  "topic_id": "topic_123",
  "topic_label": "affordable sunscreen",
  "direction": "growing",
  "forecast_horizon_days": 14,
  "historical_window": {
    "start": "YYYY-MM-DD",
    "end": "YYYY-MM-DD"
  },
  "forecast": {
    "metric": "post_volume",
    "point_estimate": null,
    "lower_bound": null,
    "upper_bound": null
  },
  "evidence": [],
  "confidence": "low | medium | high",
  "limitations": []
}
```

Use actual dates and values at runtime; nulls are preferable to invented numbers.

### 6.3 Agent 2 — Influencer Intel (critical trained ML component)

**Purpose:** Predict how a creator’s next post(s) may perform compared with that creator’s normal performance and provide a calibrated low-to-high range.

This is the most important ML requirement. A prompt-only LLM implementation is not acceptable.

#### Data requirements

Find and use a lawful public dataset containing real post-level records and observed engagement outcomes. Do not assume a dataset is suitable based on its title or a search snippet. Inspect its actual schema, data card, provenance, license/terms, collection date, field definitions, and quality before using it.

Minimum desirable post-level fields:
- Stable creator identifier (may be anonymized).
- Post identifier.
- Post timestamp.
- Caption/text or topic/hashtags where licensing permits.
- Creator follower count recorded before or at post publication, if available.
- Post format/type, if available.
- Observed likes and comments.
- Observed views/reach only if truly included and correctly defined.
- Any available shares/saves, if collected lawfully.

Do not fabricate missing fields. In particular:
- Likes/comments are not views.
- Followers are not reach.
- Engagement rate requires a clearly defined denominator.
- Do not calculate a metric from a field that is missing or recorded after the prediction time and then act as if it was available at inference.
- If actual views are not present, do not claim to predict views. Predict only outcomes the dataset truly supports.

#### Data acquisition and provenance

- Create `data/README.md` and a dataset manifest describing source name, public URL, retrieval date, license/terms, attribution requirements, raw file names, schema, and known caveats.
- Do not commit large raw datasets unless their license permits redistribution. Support local ignored data paths and documented download/import instructions.
- Make preprocessing reproducible and deterministic with a documented seed.
- If a usable dataset cannot be obtained, build the ingestion/training pipeline and a clearly labeled unavailable-data state. Do not silently substitute synthetic data for real training evidence.
- Synthetic or generated fixtures may be used only for UI development and unit tests, labeled as demo/test data and never included in reported model performance.

#### Feature engineering

Only use fields that would be known at the time the prediction is supposed to be made.

Possible features, subject to dataset availability:
- Creator's historical median/mean performance from prior posts only.
- Rolling likes/comments/views averages and dispersion.
- Number of prior posts and recency of last post.
- Posting frequency and time/day features.
- Historical performance trend/slope.
- Post format/category.
- Caption/topic/hashtag features (TF-IDF or text embeddings).
- Match between campaign topic and creator's historical content.
- Pre-publication follower count, if timestamped correctly.

Do not use future post metrics, post-publication follower snapshots, or aggregates that include the target post. Guard against target leakage and duplicate-post leakage.

#### Model approach

Start with a robust tabular baseline and improve only when validation demonstrates value:
- Baseline 1: creator's own recent historical average/median.
- Baseline 2: a simple global/category model.
- Candidate model: CatBoost or XGBoost regression; use scikit-learn preprocessing/pipelines where appropriate.
- Use `log1p` targets for heavily skewed positive engagement variables when diagnostics justify it; invert predictions correctly and document the transformation.
- Consider separate models for likes, comments, and views if each target is genuinely available.
- For intervals, consider quantile regression (for example, CatBoost quantile loss) or conformal prediction on a temporally valid calibration set.
- Store model artifacts, feature schema, target transform, training cutoff, library versions, random seed, metrics, and model version.
- Inference must load a saved model artifact. Do not retrain on every API request.

#### Validation protocol

- Split chronologically: train on earlier posts, validate on a later window, and reserve a still-later test window.
- Ensure features are generated using only information available before each post went live.
- Report whether creator identities overlap across train/validation/test. If the intended use case requires generalization to unseen creators, add a creator-held-out evaluation as a separate experiment.
- Compare with the creator's own recent average and an LLM baseline asked to predict from exactly the same available information. Record the LLM provider/model/prompt/version and ensure the LLM baseline is not given target leakage.
- Report MAE, RMSE, and R² where appropriate; include scale-aware interpretation and avoid using R² alone.
- Evaluate interval coverage: an 80% prediction interval should contain approximately 80% of later observed outcomes over a sufficient sample. Report actual coverage and interval width, overall and by relevant segment if sample size permits.
- Document missingness, sample size, date range, limitations, and cases where the model fails.
- Do not cherry-pick the best split or conceal poor results.

#### Inference response

Each prediction should include:
- Target metric and unit.
- Point estimate and lower/upper prediction bounds.
- Confidence/uncertainty classification based on real validation/calibration behavior, not an arbitrary LLM opinion.
- Model name/version.
- Prediction timestamp.
- Features/data coverage used.
- Short evidence/reason codes, ideally supported by SHAP or an equivalent explainability method.
- Limitations such as small creator history or missing follower snapshots.

The manager-facing interface must make clear that predictions are estimates, not guaranteed results.

### 6.4 Agent 3 — Campaign Auditor

**Purpose:** Determine whether a creator's observed public metrics contain unusual patterns that deserve review and whether their available public content is relevant/suitable for the campaign.

Two separate outputs must be maintained:

#### A. Metric anomaly review

Candidate approaches:
- Deterministic statistical checks for sudden outliers or inconsistent ratios.
- Isolation Forest or Local Outlier Factor when there are enough suitable observations.
- Per-creator baselines and cohort-aware comparisons where possible.

Possible signals, only when supported by fields:
- Unusual spikes relative to the creator's historical distribution.
- High likes with an atypical comments pattern.
- Abrupt follower changes when timestamped follower history exists.
- Repetitive engagement/time patterns if raw timestamps are available.
- Inconsistent performance across comparable content types.

Anomaly scores are **review signals, not proof of fraud**. Use neutral language such as “unusual pattern detected” or “manual review recommended”. Do not accuse a creator or infer purchased engagement without verified evidence.

If no fraud labels exist, do not report fraud-classification accuracy. Evaluate the anomaly method with documented synthetic unit-test cases and/or a manually reviewed, clearly qualified validation set; never pass these off as confirmed fraud labels.

#### B. Brand/content suitability

- Compare the campaign brief with publicly available creator content/captions/categories using transparent text features or embeddings.
- Return topic relevance and supporting content evidence.
- Avoid sensitive personal attribute inference (religion, political beliefs, health, sexuality, ethnicity, etc.).
- Do not infer audience age/gender or demographics unless a lawful, reliable, permissioned data source explicitly supports it.
- Separate content relevance from brand safety. Do not turn a topic similarity score into a vague universal “safety score”.
- Explain missing data and potential false positives.

Suggested output fields:
- `anomaly_status`: clear / review / insufficient_data.
- `signals`: list of observed signal IDs and measured facts.
- `brand_fit`: score or category only when derived from a defined method.
- `matched_topics`: evidence-backed topic matches.
- `potential_conflicts`: neutral, evidence-linked flags.
- `limitations`: explicit list.

### 6.5 Agent disagreement resolution

Agents may disagree. Example: a creator is associated with a fast-growing topic but their engagement history has unusual patterns.

Implement a transparent resolution policy:
- Trend Scout contributes opportunity evidence, not a final creator approval.
- Influencer Intel contributes expected outcome and uncertainty.
- Campaign Auditor contributes trust/data-quality and brand-relevance constraints.
- Severe data-quality gaps may reduce confidence or exclude a creator only under an explicit configurable policy.
- A weak anomaly signal should trigger a caveat or review, not automatically disqualify a creator.
- The optimizer applies the configured decision policy and reports the trade-off.
- UI must show why the system resolved the disagreement as it did.

---

## 7. Budget allocation and optimization engine

The optimizer is a deterministic backend service. It must not be implemented as an LLM guessing numbers.

### Inputs

- Campaign budget and currency.
- Creator eligibility and available evidence.
- Predicted performance and prediction intervals.
- Trend relevance.
- Brand/content fit.
- Audit status and evidence quality.
- Price per post or deliverable (simulated unless from an authorized source).
- Number of deliverables/posts available or assumed.
- Campaign objectives and weights.
- Optional constraints such as minimum/maximum creators, maximum budget share per creator, category mix, minimum/maximum spend, or exclude/restrict a creator.

### Objective

Optimize expected campaign value subject to budget and campaign constraints. Start with a transparent, documented scoring/optimization formulation. Do not hide arbitrary weights inside code.

An example score may combine normalized expected performance, brand fit, trend relevance, and data trust. The weights below are only an initial configuration and must be stored as editable/versioned settings—not hard-coded in multiple places:

`score_i = w_performance * performance_i + w_brand_fit * brand_fit_i + w_trend * trend_i + w_trust * trust_i`

The optimizer may then maximize aggregate expected value while respecting cost and portfolio constraints. Prefer integer decision variables for number of posts/deliverables per creator. Use OR-Tools or a well-tested equivalent if it provides a real benefit; otherwise a simpler deterministic optimizer is acceptable and must be tested.

### Required safeguards

- Total allocation cannot exceed the budget.
- Every selected creator must be eligible under the current campaign constraints.
- Do not allocate to a creator with insufficient data unless the policy explicitly allows an exploratory allocation and labels it as such.
- Prevent a single creator from consuming an unreasonable share of the campaign unless the manager explicitly permits it.
- Avoid double-counting the same post or audience result.
- Make diversification/concentration assumptions visible.
- Make price assumptions visible and label simulated costs.
- Handle infeasible constraints with a useful explanation, not a silent invalid plan.
- Use integer/paise-safe or decimal monetary arithmetic; avoid floating-point currency errors.
- Save optimizer configuration/version with every plan version.

### Output

- Selected creator portfolio.
- Deliverables/post count per creator.
- Assumed cost per deliverable and total allocation.
- Remaining/unallocated budget, if any.
- Expected outcomes derived from model predictions and aggregation rules.
- Outcome ranges/uncertainty propagation where defensible.
- Objective score and score components.
- Trade-offs and eligible alternatives not selected.
- Constraint satisfaction details.
- Explanation of how the chosen plan differs from a most-followed-creators baseline under the same budget and assumed prices.

Do not call predicted engagement “ROI” unless the system has actual conversion/revenue evidence and a defined financial calculation. Otherwise use terms such as predicted views, predicted likes/comments, expected engagement, or modeled campaign value.

---

## 8. Data model and persistence

Use a relational database with migrations. Design organization-aware tables and enforce tenant scoping at the service/repository layer.

Suggested entities (adapt as needed):

- `users`
- `organizations`
- `organization_memberships`
- `campaigns`
- `campaign_briefs`
- `campaign_plan_versions`
- `campaign_revision_events`
- `creators`
- `creator_posts`
- `creator_metrics_snapshots`
- `creator_content_topics`
- `trend_topics`
- `trend_forecasts`
- `influencer_predictions`
- `auditor_findings`
- `creator_price_assumptions`
- `portfolio_allocations`
- `dataset_sources`
- `dataset_import_runs`
- `model_versions`
- `model_evaluation_runs`
- `agent_runs`
- `audit_logs`
- `report_exports`

Requirements:
- Stable IDs and foreign keys.
- Created/updated timestamps and relevant “observed as of” timestamps.
- Dataset/source provenance for imported records.
- Model and optimizer version references for predictions and plans.
- Explicit labels for simulated commercial assumptions.
- Organization-level authorization and isolation.
- Avoid storing raw personal information that is unnecessary for the product.
- Include indexes for common list/filter/query paths.
- Use database migrations; do not rely on auto-creating production schema at startup.

---

## 9. API and backend boundaries

Use a typed REST API with validation and OpenAPI documentation. Keep route handlers thin; put business logic in service modules.

Suggested endpoints (adjust naming to existing conventions):

### Auth/workspaces
- `GET /api/v1/me`
- `GET /api/v1/organizations`
- `POST /api/v1/organizations` (if workspace creation is in scope)

### Campaigns
- `POST /api/v1/campaigns/parse-brief`
- `POST /api/v1/campaigns`
- `GET /api/v1/campaigns`
- `GET /api/v1/campaigns/{campaign_id}`
- `PATCH /api/v1/campaigns/{campaign_id}`
- `POST /api/v1/campaigns/{campaign_id}/generate-plan`
- `POST /api/v1/campaigns/{campaign_id}/revise-plan`
- `POST /api/v1/campaigns/{campaign_id}/approve-plan`
- `GET /api/v1/campaigns/{campaign_id}/versions`

### Creators and evidence
- `GET /api/v1/creators/{creator_id}`
- `GET /api/v1/creators/{creator_id}/posts`
- `GET /api/v1/creators/{creator_id}/predictions`
- `GET /api/v1/creators/{creator_id}/audit-findings`

### Agents and trends
- `POST /api/v1/agents/trend-scout/run`
- `POST /api/v1/agents/influencer-intel/predict`
- `POST /api/v1/agents/campaign-auditor/run`
- `GET /api/v1/trends`
- `GET /api/v1/trends/{topic_id}`

### Optimization and reporting
- `POST /api/v1/optimizer/allocate`
- `GET /api/v1/models`
- `GET /api/v1/models/{model_version}/evaluations`
- `GET /api/v1/reports`
- `POST /api/v1/reports/export`

### API quality
- Typed request/response schemas.
- Consistent error structure and useful HTTP status codes.
- Pagination for collection endpoints.
- Filtering/sorting allowlists; do not interpolate arbitrary user input into SQL.
- Request IDs/correlation IDs for tracing.
- Timeouts and bounded retries for external LLM calls.
- Rate limits for expensive endpoints.
- Idempotency where repeated requests could create duplicate plan versions or jobs.
- No leakage of stack traces, secrets, or internal prompts to clients.

---

## 10. Recommended technology stack

Prefer a modular monolith initially. Do not create microservices solely for appearance.

### Frontend
- Next.js App Router.
- TypeScript with strict mode.
- Tailwind CSS.
- shadcn/ui or a consistent accessible component system.
- Recharts (or another maintained charting library) for meaningful visualizations.
- React Hook Form + Zod where form validation is useful.
- Server/client boundaries used deliberately; avoid making the entire app client-rendered without reason.

### Backend
- Python 3.11+ (choose a compatible supported version).
- FastAPI.
- Pydantic v2.
- SQLAlchemy 2.x.
- Alembic migrations.
- PostgreSQL.
- Structured logging and centralized error handling.

### ML/data
- Pandas or Polars based on data volume and team familiarity.
- NumPy.
- scikit-learn.
- CatBoost or XGBoost for tabular performance prediction, selected after baseline evaluation.
- SHAP or equivalent explainability only where it adds reliable evidence.
- MLflow or a lightweight versioned artifact/model-card approach. Do not introduce MLflow if it creates disproportionate operational work for the initial deployment.

### Agent orchestration / LLM
- Use LangGraph only if stateful branching/revisions genuinely benefit from it. A typed Python orchestrator is preferable to unnecessary framework complexity.
- Wrap the LLM provider behind a small provider interface so the product is not locked to one vendor.
- Configure the provider/model through environment variables.
- Use structured output/schema validation for brief parsing and revision intent.
- Support graceful behavior when no LLM API key is configured: manual brief entry and non-LLM deterministic workflows must remain available.

### Optimization
- Google OR-Tools if integer/constraint optimization is justified and tested. Otherwise use a simpler deterministic solver.

### Infrastructure
- Docker and Docker Compose for local development (frontend, backend, PostgreSQL).
- Vercel or equivalent for frontend hosting.
- Render/Fly.io/AWS or equivalent for backend and database, depending on cost and operational constraints.
- Production deployment should be documented and environment-configurable.

Keep dependencies minimal and versions compatible. Do not add tools just to make the architecture diagram look impressive.

---

## 11. Suggested repository structure

Adapt this to the actual repository rather than forcing it blindly:

```text
spend-it-right/
├── frontend/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (workspace)/
│   │   │   ├── overview/
│   │   │   ├── campaigns/
│   │   │   ├── plan-studio/
│   │   │   ├── creators/
│   │   │   ├── trends/
│   │   │   ├── model-data/
│   │   │   ├── reports/
│   │   │   └── settings/
│   ├── components/
│   ├── features/
│   ├── lib/
│   ├── hooks/
│   ├── types/
│   └── tests/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── repositories/
│   │   ├── services/
│   │   ├── agents/
│   │   ├── orchestrator/
│   │   ├── optimizer/
│   │   ├── ml/
│   │   └── main.py
│   ├── migrations/
│   └── tests/
├── ml/
│   ├── data/
│   ├── notebooks/
│   ├── src/
│   │   ├── ingestion/
│   │   ├── preprocessing/
│   │   ├── features/
│   │   ├── training/
│   │   ├── evaluation/
│   │   └── inference/
│   ├── artifacts/        # generated; do not commit large/private data
│   └── reports/
├── docs/
│   ├── architecture.md
│   ├── implementation-plan.md
│   ├── data-provenance.md
│   ├── model-card.md
│   ├── api-contracts.md
│   └── decisions/
├── infra/
│   └── docker/
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

---

## 12. Security, privacy, and responsible AI

Build security into the product rather than adding it at the end.

### Authentication and authorization
- Use a reputable auth approach. Do not build an insecure password system from scratch.
- Enforce organization/tenant-level access on every campaign, creator workspace record, report, and model resource.
- Implement role-based permissions at minimum for owner/admin, manager/editor, and viewer.
- Creator-facing features, if implemented, require separate creator identity/consent and must not expose private brand campaign data.
- Never trust organization IDs or user IDs sent by the browser without server-side authorization.

### Data safety
- Use only lawful public or explicitly permissioned data.
- Respect platform terms, dataset licenses, attribution, and redistribution restrictions.
- Avoid unnecessary personal data retention.
- Never infer sensitive traits or use them in ranking.
- Anonymize creator names/handles in reports and challenge submissions.
- Never contact creators or automate outreach in this product scope.
- Treat creator content, captions, and imported text as untrusted input. Do not execute instructions embedded in content.

### Application security
- Validate all inputs on frontend and backend; backend is authoritative.
- Protect against SQL injection, XSS, CSRF as applicable, SSRF, insecure direct object references, mass assignment, and unsafe file uploads.
- Restrict CORS to configured origins.
- Keep secrets server-side and rotateable.
- Avoid logging tokens, personal data, or raw sensitive payloads.
- Apply request size limits, rate limits, and safe timeouts.
- Use secure cookies/session settings in production.
- Pin dependencies and document update procedure.

### Responsible recommendation behavior
- Explain missing data and uncertainty.
- Do not equate anomaly with wrongdoing.
- Do not rank using protected/sensitive attributes.
- Give the user a clear way to inspect and override recommendations.
- Keep a versioned audit trail of plan changes and approvals.

---

## 13. Reliability, observability, and performance

- Use structured logs with request/correlation IDs.
- Add health/readiness endpoints for the backend and database.
- Track job state for longer-running model/agent runs: pending, running, succeeded, failed, cancelled.
- Surface user-friendly errors while retaining diagnostic logs server-side.
- Add timeouts and bounded retries for external services; do not retry non-idempotent actions blindly.
- Cache expensive, versioned model inferences where safe; invalidate when campaign inputs, dataset/model version, or feature schema changes.
- Avoid loading entire post datasets into memory on every request.
- Add pagination and indexes for creator/campaign/post lists.
- Make model training an offline command or job, never a synchronous web request.
- Support graceful degraded operation if an optional LLM provider or external integration is unavailable.
- Add error tracking/monitoring integration only through configuration; do not hard-code vendor assumptions.

---

## 14. Testing strategy

Tests are part of the product, not optional polish.

### Frontend
- Component tests for important reusable components.
- Tests for form validation and campaign brief review.
- Tests for loading, empty, error, and permission states.
- End-to-end test for: create campaign → generate plan → revise budget → compare versions → approve plan.
- Accessibility checks for critical screens.

### Backend
- Unit tests for brief parsing validation, scoring, optimization constraints, and revision commands.
- API tests for authentication, tenant isolation, validation, pagination, and error behavior.
- Database migration tests.
- Tests to ensure no fabricated numeric outputs are returned when models/data are unavailable.
- Tests for simulated-price labels and source/model provenance.

### ML
- Data validation tests for required columns, types, date parsing, duplicates, missingness, and impossible values.
- Leakage tests ensuring target post outcomes are excluded from features.
- Deterministic preprocessing/training tests with fixed seeds.
- Temporal split tests.
- Baseline comparison and metric calculation tests.
- Interval coverage tests.
- Model artifact load/save and feature-schema compatibility tests.
- Edge cases: creator with no history, very small history, unseen category, missing follower count, and extreme outliers.

### Optimizer
- Allocation never exceeds budget.
- No ineligible creator selected.
- Integer post counts are respected.
- Budget arithmetic is exact enough for currency use.
- Infeasible constraints return a clear explanation.
- Same inputs/configuration produce reproducible results.
- Revision commands preserve unchanged constraints.

### Quality gates
Before considering a phase complete, run:
- formatter,
- linter,
- TypeScript type check,
- frontend build,
- backend tests,
- ML tests relevant to changed code,
- end-to-end test for changed user journeys.

Document any tests that cannot run and why. Never hide a failed test.

---

## 15. Product analytics and audit trail

Record meaningful events without collecting unnecessary personal data:
- campaign created/updated,
- brief parsed/edited,
- agent run started/completed/failed,
- plan generated,
- plan revised,
- creator added/removed,
- assumption changed,
- plan approved/exported.

Each plan version should preserve:
- original and normalized brief,
- agent run IDs and outputs,
- model version and dataset version,
- optimizer configuration/version,
- price assumptions and simulation labels,
- allocation results,
- prediction ranges and limitations,
- user revision commands,
- approval details.

This allows an engineer or manager to reproduce why a plan looked the way it did at a particular time.

---

## 16. Demo and seeded data policy

A polished demo is useful, but it must be honest.

- Use a clearly named **Demo workspace**.
- Add a visible **Demo data** label anywhere seeded/sample figures appear.
- Do not mix demo fixture data with real dataset/model evaluation.
- If a trained model is unavailable, show “Model not configured” or “No validated prediction available”.
- Do not create fake accuracy percentages or pretend to have trained on actual social posts.
- It is acceptable to seed a small number of fictional creators and campaign examples for UI interaction tests, provided every screen clearly labels them as fictional demo records.
- Never include fictional/demo rows in the ML training or evaluation pipeline.
- A demo campaign may use simulated prices, but the price assumption must be visible beside the allocation.

---

## 17. Required documentation and deliverables

Create and maintain:

1. `README.md` — product overview, setup, stack, commands, env, data, training, tests, and deployment.
2. `docs/architecture.md` — architecture diagram, module boundaries, data flow, agent workflow, and deployment topology.
3. `docs/implementation-plan.md` — milestones, status, risks, and completion criteria.
4. `docs/data-provenance.md` and `data/README.md` — sources, licenses, retrieval, schema, transformations, and caveats.
5. `docs/model-card.md` — model objective, training data, features, target, split, metrics, calibration, intended use, limitations, and version.
6. `docs/api-contracts.md` — key API contracts and examples.
7. `docs/decisions/` — short architecture decision records for material choices.
8. A concise report (maximum five pages when preparing the challenge submission) covering data, model, evaluation, results, limitations, and the campaign-plan comparison.
9. A reproducible two-minute demo path following one manager from an unclear goal to a confident, approved plan.

Do not write unsupported claims into these documents. Clearly distinguish implemented features from planned features.

---

## 18. Phased implementation sequence

Build in this order. Do not spend time polishing secondary pages while the core end-to-end flow is broken.

### Phase 0 — Repository inspection and baseline

- Inspect repository and existing implementation.
- Identify what can be reused.
- Write implementation plan and architecture notes.
- Establish lint, format, type-check, test, and build commands.
- Create `.env.example` and `.gitignore` safeguards.

**Exit criteria:** project runs locally; baseline quality commands work; no secrets or data dumps are committed.

### Phase 1 — Product foundation

- App shell, design tokens, navigation, responsive layout.
- Auth/workspace/role foundation.
- PostgreSQL schema and migrations.
- Campaign/creator core entities.
- Typed frontend/backend API client.
- Error/loading/empty state patterns.

**Exit criteria:** user can sign in, access a workspace, and create/view a persisted draft campaign.

### Phase 2 — Real data foundation

- Research and select a lawful dataset.
- Record provenance, license, and schema.
- Build ingestion and data validation.
- Persist/import creator and post metadata or maintain reproducible local ML data pipeline with stable IDs.
- Expose data-quality information.

**Exit criteria:** team can reproduce the import and see actual row/field counts and missingness; or the product accurately reports that a valid dataset is not yet configured.

### Phase 3 — Influencer Intel

- Establish recent-average baseline.
- Train candidate regression model.
- Build leakage-safe temporal feature pipeline.
- Evaluate against required baselines.
- Calibrate prediction ranges.
- Save/version model artifacts and model card.
- Expose typed inference service and UI evidence.

**Exit criteria:** inference uses a saved team-trained model; test metrics and interval coverage are reproducible; unavailable targets are not claimed.

### Phase 4 — Trend Scout and Campaign Auditor

- Build topic/time aggregation and forecast baseline.
- Add temporal validation for forecasts.
- Build anomaly signals and brand/content relevance analysis.
- Add structured agent result schemas.
- Add tests and neutral explanation language.

**Exit criteria:** all three agents produce validated, evidence-backed outputs with provenance and limitations.

### Phase 5 — Orchestration and optimization

- Parse natural-language briefs into typed schemas.
- Coordinate agent runs.
- Implement scoring/constraints and budget optimizer.
- Create explainable portfolio recommendation.
- Implement natural-language plan revisions through typed commands.
- Save plan versions and diff history.

**Exit criteria:** a manager can create a campaign, generate a plan, challenge it, revise the budget/constraints, see a valid new plan, and save/approve it.

### Phase 6 — Product UI completion

- Complete Plan Studio.
- Build creator detail pages and recommendation cards.
- Build Trends and Model & Data pages.
- Complete reports and exports.
- Ensure all pages use real API data or visibly labeled demo fixtures.

**Exit criteria:** complete primary journey is usable at desktop and mobile widths; no dead controls or unexplained metrics.

### Phase 7 — Hardening and release

- Run security, tenant isolation, accessibility, performance, and end-to-end checks.
- Verify migrations and clean environment setup.
- Add monitoring/health checks.
- Prepare deployment configuration and runbook.
- Prepare five-page report and two-minute demo script.

**Exit criteria:** a fresh developer can follow the README to run the product; the core user journey passes; limitations are clearly documented.

---

## 19. Acceptance criteria — the complete product must demonstrate

### User experience
- [ ] A manager can create a campaign from natural language.
- [ ] The parsed brief is reviewable and editable.
- [ ] The system asks only material follow-up questions.
- [ ] One unified plan summarizes all three agents.
- [ ] Creator cards show useful evidence and data provenance.
- [ ] The manager can inspect uncertainty, risks, and trade-offs.
- [ ] The manager can say “Cut the budget to ₹6,00,000” and receive a recalculated plan.
- [ ] The manager can challenge a creator choice and see alternatives.
- [ ] The user can save, compare, undo, approve, and export plan versions.
- [ ] Desktop and mobile layouts are usable and accessible.

### ML and data integrity
- [ ] Influencer Intel uses a saved model trained by the team on real post records and real observed labels.
- [ ] Dataset source, license/terms, schema, and retrieval details are documented.
- [ ] Features use only information available before the target post.
- [ ] Evaluation is chronological and reproducible.
- [ ] Creator recent-average baseline is reported.
- [ ] LLM baseline using equivalent information is reported, or its unavailable status and reason are documented.
- [ ] Prediction interval coverage is measured and reported.
- [ ] Views are predicted only if actual view labels exist.
- [ ] Model outputs include version, timestamp, uncertainty, and limitations.
- [ ] Every number in the UI can be traced to data, model, calculation, optimizer, user input, or a labeled simulation.

### Agent and decision integrity
- [ ] Trend Scout has a time-based evidence/forecast method.
- [ ] Influencer Intel materially affects the portfolio decision.
- [ ] Campaign Auditor affects confidence, review flags, or eligibility through a documented policy.
- [ ] Agent disagreements are resolved transparently.
- [ ] Anomaly flags are not presented as proof of fraud.
- [ ] Budget allocation obeys constraints and uses deterministic calculations.
- [ ] Simulated creator prices are clearly labeled.
- [ ] Plan comparison includes the most-followed-creators baseline under the same budget and assumed prices.

### Engineering quality
- [ ] Typed APIs, migrations, validation, and structured errors exist.
- [ ] Organization-level access controls are tested.
- [ ] No secrets are committed or exposed to the browser.
- [ ] Unit, integration, ML, and end-to-end tests cover critical paths.
- [ ] README and architecture/data/model documentation are current.
- [ ] Product starts from a fresh setup using documented commands.

---

## 20. What not to build

Do not build:
- A generic creator search engine with filters as the main product.
- A social media analytics dashboard that leaves all decisions to the manager.
- A chatbot that recommends creators without a team-trained prediction model.
- Three disconnected agent report pages.
- An LLM that invents creator statistics, performance, prices, or trend values.
- A “fraud detector” that accuses creators based on anomaly scores.
- A high-accuracy model with no usable product experience.
- A complex microservice architecture with no operational reason.
- Paid social-media scraping, private-account scraping, or automated creator outreach.
- Unnecessary blockchain, token, crypto, or unrelated technology features.
- Fake AI animations or decorative dashboards in place of real functionality.

---

## 21. First task for Codex

Start now:

1. Inspect the current repository and summarize the existing state, framework, useful code, missing foundations, and any obvious blockers.
2. Create/update `docs/implementation-plan.md` and `docs/architecture.md` based on the actual repository.
3. Set up or repair the project’s development quality gates and `.env.example`.
4. Implement the first complete vertical slice: **workspace shell → create campaign from a natural-language brief (with manual fallback) → persist draft → show the campaign detail page**.
5. Add tests for the implemented slice and run lint/type-check/tests/build.
6. Report exactly what changed, commands run, test results, and the next concrete task. Do not claim unimplemented features are complete.

After the first slice, continue through the phases above. Keep the repository runnable at every stage.

---

## 22. Product quality bar

The final experience should feel like a credible SaaS product that a creator-marketing team could adopt: coherent visual design, clear navigation, polished creator profiles, explainable recommendations, reliable campaign workflows, and transparent data provenance.

The backend should feel like a maintainable software product: typed boundaries, modular services, migrations, tests, observability, tenant isolation, and reproducible ML artifacts.

The AI should feel like a capable colleague—not a source of made-up certainty. It should know what it knows, show its evidence, expose what it does not know, and adapt when the manager changes their mind.

**Build Spend It Right as a product that happens to be demonstrated in a challenge—not as a challenge demo pretending to be a product.**
