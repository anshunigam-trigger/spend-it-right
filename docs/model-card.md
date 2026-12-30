# Influencer Intel model card

## Status: not trained

There is no trained or validated Influencer Intel model in this repository. No predictions, accuracy results, interval coverage, or model artifact are available. Importing a dataset does not train a model.

## Planned objective

Estimate a creator's next-post observed engagement relative to the creator's own recent history using only fields available before that post. Views may be a separate target only when enough real view labels are present. The target, eligible population, minimum history, features, chronological split, evaluation metrics, and interval calibration must be fixed and documented after a permitted dataset is reviewed.

## Required evaluation before use

- Chronological train/validation/test split with creator and timestamp leakage checks.
- Recent creator average baseline on the same held-out posts.
- Equivalent-information LLM baseline or a documented reason it cannot be run.
- MAE and a scale-aware metric, plus prediction interval coverage and width.
- Calibration and subgroup/missingness analysis that avoids protected traits.
- Reproducible artifacts, dataset version, feature schema, source provenance, and limitations.

## Intended use and limitations

Until training and validation are complete, the UI must show "Model not configured" and must not rank creators using fabricated predictions. Historical post metrics are descriptive and are not forecasts. Dataset permissions, platform drift, data age, disclosure quality, and incomplete labels can limit any future model.
