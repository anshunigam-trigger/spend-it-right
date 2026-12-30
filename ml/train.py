"""Train Influencer Intel from locally imported, permitted, observed post records.

Only real imported records are eligible for product training. The utility refuses to
train on files marked as demo data and keeps a chronological holdout evaluation.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
from datetime import datetime, timezone
from pathlib import Path
from statistics import mean, pstdev
from typing import Any

import joblib
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

FEATURES = [
    "prior_post_count",
    "prior_likes_mean_3",
    "prior_comments_mean_3",
    "prior_likes_mean_10",
    "prior_comments_mean_10",
    "prior_likes_std_10",
    "prior_comments_std_10",
    "days_since_previous",
    "previous_followers",
]
TARGETS = ("likes", "comments")


def make_examples(posts: list[dict[str, Any]]) -> list[dict[str, Any]]:
    creators: dict[str, list[dict[str, Any]]] = {}
    for post in posts:
        if not post.get("creatorKey"):
            continue
        creators.setdefault(post["creatorKey"], []).append(post)

    examples: list[dict[str, Any]] = []
    for creator_posts in creators.values():
        ordered = sorted(creator_posts, key=lambda item: item["postedAt"])
        history: list[dict[str, Any]] = []
        for target in ordered:
            if len(history) >= 2:
                recent3 = history[-3:]
                recent10 = history[-10:]
                last_time = datetime.fromisoformat(history[-1]["postedAt"].replace("Z", "+00:00"))
                target_time = datetime.fromisoformat(target["postedAt"].replace("Z", "+00:00"))
                likes10 = [float(item["likes"]) for item in recent10]
                comments10 = [float(item["comments"]) for item in recent10]
                examples.append(
                    {
                        "timestamp": target["postedAt"],
                        "features": [
                            len(history),
                            mean(float(item["likes"]) for item in recent3),
                            mean(float(item["comments"]) for item in recent3),
                            mean(likes10),
                            mean(comments10),
                            pstdev(likes10),
                            pstdev(comments10),
                            max(0.0, (target_time - last_time).total_seconds() / 86400),
                            float(history[-1]["followers"]) if history[-1].get("followers") is not None else 0.0,
                        ],
                        "targets": {name: float(target[name]) for name in TARGETS},
                    }
                )
            history.append(target)
    return sorted(examples, key=lambda item: item["timestamp"])


def regression_metrics(actual: np.ndarray, predicted: np.ndarray, baseline: np.ndarray) -> dict[str, float | None]:
    return {
        "mae": float(mean_absolute_error(actual, predicted)),
        "rmse": float(math.sqrt(mean_squared_error(actual, predicted))),
        "r2": float(r2_score(actual, predicted)) if len(actual) > 1 else None,
        "recent_average_baseline_mae": float(mean_absolute_error(actual, baseline)),
    }


def train(input_dir: Path, artifact_dir: Path) -> dict[str, Any]:
    dataset_meta = json.loads((input_dir / "dataset.json").read_text(encoding="utf-8"))
    if dataset_meta.get("demoData") is True:
        raise ValueError("Demo data cannot be used to train Influencer Intel.")
    stored = json.loads((input_dir / "posts.json").read_text(encoding="utf-8"))
    examples = make_examples(stored["posts"])
    if len(examples) < 50:
        raise ValueError(f"Training requires at least 50 leakage-safe next-post examples; found {len(examples)}.")

    first_cut = int(len(examples) * 0.70)
    second_cut = int(len(examples) * 0.85)
    train_rows = examples[:first_cut]
    validation_rows = examples[first_cut:second_cut]
    test_rows = examples[second_cut:]
    if len(validation_rows) < 5 or len(test_rows) < 5:
        raise ValueError("Chronological validation and test windows each need at least five examples.")

    models: dict[str, Any] = {}
    report: dict[str, Any] = {}
    for target in TARGETS:
        model = RandomForestRegressor(n_estimators=240, min_samples_leaf=3, max_features=0.85, random_state=42, n_jobs=-1)
        x_train = np.asarray([item["features"] for item in train_rows], dtype=float)
        y_train = np.log1p([item["targets"][target] for item in train_rows])
        model.fit(x_train, y_train)
        x_validation = np.asarray([item["features"] for item in validation_rows], dtype=float)
        y_validation = np.log1p([item["targets"][target] for item in validation_rows])
        validation_prediction_log = model.predict(x_validation)
        interval_radius = float(np.quantile(np.abs(y_validation - validation_prediction_log), 0.80, method="higher"))
        x_test = np.asarray([item["features"] for item in test_rows], dtype=float)
        actual = np.asarray([item["targets"][target] for item in test_rows], dtype=float)
        prediction_log = model.predict(x_test)
        predicted = np.expm1(prediction_log).clip(min=0)
        baseline = np.asarray([item["features"][2 if target == "comments" else 1] for item in test_rows], dtype=float)
        lower = np.expm1(prediction_log - interval_radius).clip(min=0)
        upper = np.expm1(prediction_log + interval_radius).clip(min=0)
        report[target] = {
            **regression_metrics(actual, predicted, baseline),
            "test_interval_coverage": float(np.mean((actual >= lower) & (actual <= upper))),
            "mean_interval_width": float(np.mean(upper - lower)),
            "interval_level": 0.80,
            "validation_examples_for_interval": len(validation_rows),
        }
        models[target] = {"model": model, "interval_radius_log": interval_radius}

    data_hash = hashlib.sha256((input_dir / "posts.json").read_bytes()).hexdigest()
    version = f"intel-{data_hash[:12]}-{datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')}"
    artifact_dir.mkdir(parents=True, exist_ok=True)
    artifact_path = artifact_dir / f"{version}.joblib"
    joblib.dump({"version": version, "features": FEATURES, "models": models}, artifact_path)
    metadata = {
        "status": "trained_requires_review",
        "version": version,
        "trainedAt": datetime.now(timezone.utc).isoformat(),
        "datasetId": dataset_meta.get("id"),
        "datasetTitle": dataset_meta.get("title"),
        "datasetSourceUrl": dataset_meta.get("sourceUrl"),
        "datasetLicense": dataset_meta.get("license"),
        "datasetImportedAt": dataset_meta.get("importedAt"),
        "datasetHash": data_hash,
        "trainWindow": [train_rows[0]["timestamp"], train_rows[-1]["timestamp"]],
        "validationWindow": [validation_rows[0]["timestamp"], validation_rows[-1]["timestamp"]],
        "testWindow": [test_rows[0]["timestamp"], test_rows[-1]["timestamp"]],
        "exampleCounts": {"train": len(train_rows), "validation": len(validation_rows), "test": len(test_rows)},
        "features": FEATURES,
        "target": "Observed next-post likes and comments, predicted separately",
        "metrics": report,
        "artifact": artifact_path.name,
        "limitations": [
            "A trained artifact requires human review of data rights, chronological evaluation, baselines, and calibration before serving predictions.",
            "The 80% interval uses validation residuals and must be inspected for test coverage before use.",
            "Historical post counts do not establish views, reach, conversions, or sponsored campaign outcomes.",
        ],
    }
    report_path = artifact_dir / "model-report.json"
    temp_report = artifact_dir / "model-report.json.tmp"
    temp_report.write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    temp_report.replace(report_path)
    return metadata


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input-dir", type=Path, required=True)
    parser.add_argument("--artifact-dir", type=Path, required=True)
    args = parser.parse_args()
    print(json.dumps(train(args.input_dir, args.artifact_dir), indent=2))


if __name__ == "__main__":
    main()
