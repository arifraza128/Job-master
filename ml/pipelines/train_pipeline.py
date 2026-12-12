from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import Pipeline

from backend.app.core.config import settings
from backend.app.nlp.jd_parser import parse_job_description
from backend.app.parser.document_parser import parse_resume_bytes
from backend.app.scoring.match_scorer import extract_structured_features
from ml.evaluation.metrics import check_release_gate, evaluate_predictions
from ml.pipelines.data_loader import (
    generate_synthetic_datasets,
    load_hf_dataset_as_dataframe,
    load_local_csv_datasets,
    validate_and_standardize_dataframe,
)

from sklearn.preprocessing import StandardScaler

FEATURE_COLUMNS = [
    "required_skill_coverage",
    "preferred_skill_coverage",
    "responsibility_alignment",
    "tfidf_cosine",
    "bm25_similarity",
    "experience_ratio",
    "domain_overlap",
    "impact_ratio",
    "education_match",
    "parseability_score",
    "domain_compatibility_prob",
]


def _grouped_train_val_test_split(
    df: pd.DataFrame,
    seed: int = 42,
) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    """Split by resume group so near-identical resumes never leak across train/val/test."""
    gss1 = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=seed)
    train_val_idx, test_idx = next(gss1.split(df, df["label_binary"], groups=df["split_group"]))
    train_val = df.iloc[train_val_idx].reset_index(drop=True)
    test_df = df.iloc[test_idx].reset_index(drop=True)

    gss2 = GroupShuffleSplit(n_splits=1, test_size=0.25, random_state=seed)
    train_idx, val_idx = next(
        gss2.split(train_val, train_val["label_binary"], groups=train_val["split_group"])
    )
    train_df = train_val.iloc[train_idx].reset_index(drop=True)
    val_df = train_val.iloc[val_idx].reset_index(drop=True)

    # Leakage verification
    assert set(train_df["split_group"]).isdisjoint(set(test_df["split_group"])), "Train/test group leakage!"
    assert set(val_df["split_group"]).isdisjoint(set(test_df["split_group"])), "Val/test group leakage!"
    return train_df, val_df, test_df


def _featurize_dataframe(df: pd.DataFrame, domain_model: Any = None) -> pd.DataFrame:
    rows: list[dict[str, float]] = []
    domain_probs: list[float] | None = None
    if domain_model is not None and len(df) > 0:
        combined = [
            f"RESUME: {str(r)[:2500]} [SEP] JD: {str(j)[:2500]}"
            for r, j in zip(df["resume_text"], df["jd_text"])
        ]
        domain_probs = [float(p) for p in domain_model.predict_proba(combined)[:, 1]]

    for idx, row in enumerate(df.itertuples(index=False)):
        parsed_res = parse_resume_bytes(str(row.resume_text)[:3500].encode("utf-8"), ".txt")
        parsed_jd = parse_job_description(str(row.jd_text)[:3500])
        feats = extract_structured_features(parsed_res, parsed_jd)
        feats["domain_compatibility_prob"] = (
            round(domain_probs[idx], 4) if domain_probs is not None else feats["domain_overlap"]
        )
        rows.append(feats)
    return pd.DataFrame(rows, columns=FEATURE_COLUMNS)


def train_domain_auxiliary_classifier(
    domain_df: pd.DataFrame,
    artifacts_dir: Path,
) -> dict[str, Any]:
    """
    Train the auxiliary domain-compatibility classifier (0xnbk/resume-domain-classifier-v1-en).
    Strictly auxiliary: estimates same-domain vs cross-domain compatibility, NOT full job fit.
    """
    train_df, _val_df, test_df = _grouped_train_val_test_split(domain_df)
    X_train = [f"RESUME: {r[:2500]} [SEP] JD: {j[:2500]}" for r, j in zip(train_df["resume_text"], train_df["jd_text"])]
    y_train = train_df["label_binary"].to_numpy()

    X_test = [f"RESUME: {r[:2500]} [SEP] JD: {j[:2500]}" for r, j in zip(test_df["resume_text"], test_df["jd_text"])]
    y_test = test_df["label_binary"].to_numpy()

    pipe = Pipeline(
        [
            ("tfidf", TfidfVectorizer(max_features=8000, ngram_range=(1, 2), stop_words="english")),
            ("clf", LogisticRegression(max_iter=500, random_state=42)),
        ]
    )
    pipe.fit(X_train, y_train)
    probs = pipe.predict_proba(X_test)[:, 1]
    metrics = evaluate_predictions(y_test, probs)

    out_path = artifacts_dir / "domain_classifier.joblib"
    joblib.dump(pipe, out_path)
    return {
        "artifact": str(out_path),
        "split_counts": {"train": len(train_df), "test": len(test_df)},
        "test_metrics": metrics,
    }


def train_match_models(
    match_df: pd.DataFrame,
    artifacts_dir: Path,
    model_version: str = "match-model-0.1.0",
    enforce_gate: bool = False,
) -> dict[str, Any]:
    """
    Compare Baseline 1 (skill overlap), Baseline 2 (TF-IDF/BM25), and Baseline 3 (Structured + Calibrated ML)
    on a locked grouped test split, compute slice metrics, and enforce the release gate.
    """
    train_df, val_df, test_df = _grouped_train_val_test_split(match_df)

    domain_model_path = artifacts_dir / "domain_classifier.joblib"
    domain_model = joblib.load(domain_model_path) if domain_model_path.exists() else None

    X_train = _featurize_dataframe(train_df, domain_model=domain_model)
    y_train = train_df["label_binary"].to_numpy()

    X_val = _featurize_dataframe(val_df, domain_model=domain_model)
    y_val = val_df["label_binary"].to_numpy()

    X_test = _featurize_dataframe(test_df, domain_model=domain_model)
    y_test = test_df["label_binary"].to_numpy()
    y_test_graded = test_df["label_graded"].to_numpy()

    # Baseline 1: Required skill overlap
    b1_probs = X_test["required_skill_coverage"].to_numpy()
    b1_metrics = evaluate_predictions(y_test, b1_probs, y_test_graded)

    # Baseline 2: Lexical TF-IDF + BM25 average
    b2_probs = (0.5 * X_test["tfidf_cosine"] + 0.5 * X_test["bm25_similarity"]).to_numpy()
    b2_metrics = evaluate_predictions(y_test, b2_probs, y_test_graded)

    # Baseline 3 / Candidate: compare regularized LogisticRegression vs GBDT strictly on validation split
    candidates = [
        (
            "logreg",
            Pipeline([("scaler", StandardScaler()), ("clf", LogisticRegression(C=0.5, max_iter=500, random_state=42))]),
        ),
        (
            "gbdt",
            GradientBoostingClassifier(n_estimators=60, max_depth=2, learning_rate=0.06, random_state=42),
        ),
    ]
    best_estimator = None
    best_val_auc = -1.0
    for _cname, est in candidates:
        est.fit(X_train[FEATURE_COLUMNS], y_train)
        val_probs = est.predict_proba(X_val[FEATURE_COLUMNS])[:, 1]
        val_auc = evaluate_predictions(y_val, val_probs)["roc_auc"]
        if val_auc > best_val_auc:
            best_val_auc = val_auc
            best_estimator = est
    base_estimator = best_estimator

    # Calibrate on separate validation split (Platt / sigmoid or isotonic when enough samples)
    method = "isotonic" if len(val_df) >= 60 else "sigmoid"
    try:
        from sklearn.frozen import FrozenEstimator

        calibrator = CalibratedClassifierCV(estimator=FrozenEstimator(base_estimator), method=method)
    except ImportError:
        calibrator = CalibratedClassifierCV(estimator=base_estimator, method=method, cv="prefit")
    calibrator.fit(X_val[FEATURE_COLUMNS], y_val)

    cand_probs = calibrator.predict_proba(X_test[FEATURE_COLUMNS])[:, 1]
    cand_metrics = evaluate_predictions(y_test, cand_probs, y_test_graded)

    # Slice evaluation by resume length (short vs standard) as a lawful robustness slice
    lengths = test_df["resume_text"].str.len().to_numpy()
    median_len = float(np.median(lengths))
    short_mask = lengths <= median_len
    long_mask = lengths > median_len
    slice_metrics = {
        "short_resumes": evaluate_predictions(y_test[short_mask], cand_probs[short_mask], y_test_graded[short_mask])
        if np.any(short_mask)
        else {},
        "longer_resumes": evaluate_predictions(y_test[long_mask], cand_probs[long_mask], y_test_graded[long_mask])
        if np.any(long_mask)
        else {},
    }

    strongest_baseline_name = "baseline_1_skill_overlap" if b1_metrics["roc_auc"] >= b2_metrics["roc_auc"] else "baseline_2_lexical"
    strongest_baseline_metrics = b1_metrics if strongest_baseline_name == "baseline_1_skill_overlap" else b2_metrics

    gate_passed, gate_reason = check_release_gate(
        cand_metrics, strongest_baseline_metrics, primary_metric="roc_auc", min_improvement=0.0
    )

    artifact_path = artifacts_dir / "match_model.joblib"
    if gate_passed or not enforce_gate:
        joblib.dump(
            {
                "model": calibrator,
                "feature_names": FEATURE_COLUMNS,
                "model_version": model_version,
                "taxonomy_version": settings.taxonomy_version,
                "calibration_method": method,
            },
            artifact_path,
        )

    return {
        "model_version": model_version,
        "calibration_method": method,
        "split_counts": {"train": len(train_df), "val_calibration": len(val_df), "test": len(test_df)},
        "baselines": {
            "baseline_1_skill_overlap": b1_metrics,
            "baseline_2_lexical": b2_metrics,
        },
        "candidate_calibrated_gbdt": cand_metrics,
        "slice_metrics": slice_metrics,
        "strongest_baseline": strongest_baseline_name,
        "release_gate_passed": gate_passed,
        "release_gate_reason": gate_reason,
        "artifact": str(artifact_path) if (gate_passed or not enforce_gate) else None,
    }


def write_model_card(report: dict[str, Any], out_path: Path) -> None:
    match_res = report["match_model"]
    cand = match_res["candidate_calibrated_gbdt"]
    b1 = match_res["baselines"]["baseline_1_skill_overlap"]
    b2 = match_res["baselines"]["baseline_2_lexical"]

    card = f"""# Model Card — {match_res['model_version']}

- **Generated (UTC)**: {report['generated_at_utc']}
- **Training Mode**: `{report['mode']}`
- **Taxonomy Version**: `{settings.taxonomy_version}`
- **Calibration Method**: `{match_res['calibration_method']}` (fit on separate validation split)
- **Release Gate**: {'PASSED' if match_res['release_gate_passed'] else 'FAILED'} — {match_res['release_gate_reason']}

## Intended Use & Scope Boundary
- Produces an **estimated resume-to-JD compatibility score** for job-seeker decision support.
- **Not** an employer ATS simulator, **not** an automated candidate screening/rejection model, and **not** a guarantee of interview selection.

## Grouped Split Sizes (Leakage-Checked)
- Train: `{match_res['split_counts']['train']}`
- Validation / Calibration: `{match_res['split_counts']['val_calibration']}`
- Locked Test: `{match_res['split_counts']['test']}`

## Held-Out Test Metrics Comparison

| Model | ROC-AUC (95% CI) | PR-AUC | F1 | Brier | ECE | Spearman | NDCG@5 |
|---|---|---|---|---|---|---|---|
| Baseline 1 (Skill Overlap) | {b1['roc_auc']} {b1['roc_auc_ci95']} | {b1['pr_auc']} | {b1['f1']} | {b1['brier_score']} | {b1['ece']} | {b1.get('spearman', '-')} | {b1.get('ndcg_at_5', '-')} |
| Baseline 2 (TF-IDF + BM25) | {b2['roc_auc']} {b2['roc_auc_ci95']} | {b2['pr_auc']} | {b2['f1']} | {b2['brier_score']} | {b2['ece']} | {b2.get('spearman', '-')} | {b2.get('ndcg_at_5', '-')} |
| Candidate (Calibrated GBDT) | {cand['roc_auc']} {cand['roc_auc_ci95']} | {cand['pr_auc']} | {cand['f1']} | {cand['brier_score']} | {cand['ece']} | {cand.get('spearman', '-')} | {cand.get('ndcg_at_5', '-')} |

## Known Limitations
- Weakly supervised or synthetic datasets do not replace a double-annotated human gold test set.
- Taxonomy coverage is curated (`{settings.taxonomy_version}`) and should be expanded for niche domains.
- Never infer or use protected characteristics.
"""
    out_path.write_text(card, encoding="utf-8")


def run_pipeline(
    mode: str = "synthetic",
    domain_dataset: str = "0xnbk/resume-domain-classifier-v1-en",
    match_dataset: str = "ArifRaza123/job-resume-matching-bucket",
    data_dir: str = "ml/data/raw",
    max_rows: int = 4000,
    max_domain_rows: int = 25_000,
    max_match_rows: int = 3_000,
    enforce_gate: bool = False,
) -> dict[str, Any]:
    artifacts_dir = Path("ml/models/artifacts")
    artifacts_dir.mkdir(parents=True, exist_ok=True)
    Path("ml/data").mkdir(parents=True, exist_ok=True)
    Path("ml/evaluation").mkdir(parents=True, exist_ok=True)

    if mode == "synthetic":
        raw_domain_df, raw_match_df = generate_synthetic_datasets(n_samples=160)
        domain_name = "synthetic_domain_smoke"
        match_name = "synthetic_match_smoke"
    elif mode == "local_csv":
        raw_domain_df, raw_match_df = load_local_csv_datasets(
            data_dir=data_dir,
            max_domain_rows=max_domain_rows,
            max_match_rows=max_match_rows,
        )
        domain_name = f"local_csv_domain ({data_dir})"
        match_name = f"local_csv_matches ({data_dir})"
    elif mode == "huggingface":
        raw_domain_df = load_hf_dataset_as_dataframe(domain_dataset, max_rows=max_rows)
        raw_match_df = load_hf_dataset_as_dataframe(match_dataset, max_rows=max_rows)
        domain_name = domain_dataset
        match_name = match_dataset
    else:
        raise ValueError(f"Unsupported mode: {mode}")

    dom_cap = max_domain_rows if mode == "local_csv" else max_rows
    mat_cap = max_match_rows if mode == "local_csv" else max_rows
    print(f"[1/3] Validating datasets (domain={len(raw_domain_df)}, match={len(raw_match_df)})...", flush=True)
    domain_df, domain_val_report = validate_and_standardize_dataframe(raw_domain_df, domain_name, max_rows=dom_cap)
    match_df, match_val_report = validate_and_standardize_dataframe(raw_match_df, match_name, max_rows=mat_cap)

    print(f"[2/3] Training auxiliary domain classifier on {len(domain_df)} grouped pairs...", flush=True)
    domain_result = train_domain_auxiliary_classifier(domain_df, artifacts_dir)
    print(f"[3/3] Training & calibrating match model on {len(match_df)} grouped pairs...", flush=True)
    match_result = train_match_models(
        match_df,
        artifacts_dir,
        model_version=f"match-model-0.1.0-{mode}",
        enforce_gate=enforce_gate,
    )

    now_utc = datetime.now(timezone.utc).isoformat()
    manifest = {
        "generated_at_utc": now_utc,
        "mode": mode,
        "datasets": [
            domain_val_report.__dict__,
            match_val_report.__dict__,
        ],
    }
    Path("ml/data/dataset_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    full_report = {
        "generated_at_utc": now_utc,
        "mode": mode,
        "taxonomy_version": settings.taxonomy_version,
        "domain_auxiliary_model": domain_result,
        "match_model": match_result,
    }
    Path("ml/evaluation/metrics_report.json").write_text(json.dumps(full_report, indent=2), encoding="utf-8")
    write_model_card(full_report, Path("ml/models/model_card.md"))

    if enforce_gate and not match_result["release_gate_passed"]:
        print(match_result["release_gate_reason"], file=sys.stderr)
        sys.exit(1)

    return full_report


def main() -> None:
    parser = argparse.ArgumentParser(description="AI Resume ATS Analyzer MLDLC Training Pipeline")
    parser.add_argument("--mode", choices=["synthetic", "local_csv", "huggingface"], default="synthetic")
    parser.add_argument("--domain-dataset", default="0xnbk/resume-domain-classifier-v1-en")
    parser.add_argument("--match-dataset", default="ArifRaza123/job-resume-matching-bucket")
    parser.add_argument("--data-dir", default="ml/data/raw")
    parser.add_argument("--max-rows", type=int, default=4000)
    parser.add_argument("--max-domain-rows", type=int, default=25000)
    parser.add_argument("--max-match-rows", type=int, default=3000)
    parser.add_argument("--enforce-gate", action="store_true")
    args = parser.parse_args()

    report = run_pipeline(
        mode=args.mode,
        domain_dataset=args.domain_dataset,
        match_dataset=args.match_dataset,
        data_dir=args.data_dir,
        max_rows=args.max_rows,
        max_domain_rows=args.max_domain_rows,
        max_match_rows=args.max_match_rows,
        enforce_gate=args.enforce_gate,
    )
    print(json.dumps(report["match_model"]["release_gate_reason"]))
    print("Saved manifest -> ml/data/dataset_manifest.json")
    print("Saved metrics  -> ml/evaluation/metrics_report.json")
    print("Saved card     -> ml/models/model_card.md")


if __name__ == "__main__":
    main()
