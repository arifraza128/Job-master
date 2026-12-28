from __future__ import annotations

import math
from typing import Any

import numpy as np
from scipy.stats import spearmanr
from sklearn.metrics import (
    average_precision_score,
    brier_score_loss,
    f1_score,
    mean_absolute_error,
    roc_auc_score,
)


def expected_calibration_error(y_true: np.ndarray, y_prob: np.ndarray, n_bins: int = 10) -> float:
    bins = np.linspace(0.0, 1.0, n_bins + 1)
    ece = 0.0
    n = len(y_true)
    if n == 0:
        return 0.0
    for i in range(n_bins):
        mask = (y_prob >= bins[i]) & (y_prob < bins[i + 1] if i < n_bins - 1 else y_prob <= bins[i + 1])
        if np.any(mask):
            acc = float(np.mean(y_true[mask]))
            conf = float(np.mean(y_prob[mask]))
            ece += (np.sum(mask) / n) * abs(acc - conf)
    return round(float(ece), 4)


def ndcg_at_k(relevances: list[float], k: int = 5) -> float:
    rel = relevances[:k]
    if not rel:
        return 0.0
    dcg = sum((2**r - 1) / math.log2(idx + 2) for idx, r in enumerate(rel))
    ideal = sorted(relevances, reverse=True)[:k]
    idcg = sum((2**r - 1) / math.log2(idx + 2) for idx, r in enumerate(ideal))
    return round(dcg / idcg, 4) if idcg > 0 else 0.0


def bootstrap_ci(
    y_true: np.ndarray,
    y_score: np.ndarray,
    metric_fn: Any,
    n_boot: int = 200,
    seed: int = 42,
) -> tuple[float, float]:
    rng = np.random.default_rng(seed)
    n = len(y_true)
    if n < 5:
        val = float(metric_fn(y_true, y_score))
        return round(val, 4), round(val, 4)
    vals: list[float] = []
    for _ in range(n_boot):
        idx = rng.integers(0, n, size=n)
        yt = y_true[idx]
        ys = y_score[idx]
        if len(np.unique(yt)) < 2:
            continue
        try:
            vals.append(float(metric_fn(yt, ys)))
        except Exception:
            continue
    if not vals:
        return 0.0, 0.0
    lo, hi = np.percentile(vals, [2.5, 97.5])
    return round(float(lo), 4), round(float(hi), 4)


def evaluate_predictions(
    y_true_binary: np.ndarray,
    y_prob: np.ndarray,
    y_graded: np.ndarray | None = None,
) -> dict[str, Any]:
    y_prob = np.clip(y_prob, 0.0, 1.0)
    y_pred = (y_prob >= 0.5).astype(int)

    has_two_classes = len(np.unique(y_true_binary)) >= 2
    roc_auc = round(float(roc_auc_score(y_true_binary, y_prob)), 4) if has_two_classes else 0.0
    pr_auc = round(float(average_precision_score(y_true_binary, y_prob)), 4) if has_two_classes else 0.0
    f1 = round(float(f1_score(y_true_binary, y_pred, zero_division=0)), 4)
    brier = round(float(brier_score_loss(y_true_binary, y_prob)), 4)
    ece = expected_calibration_error(y_true_binary, y_prob)

    ci_lo, ci_hi = (
        bootstrap_ci(y_true_binary, y_prob, roc_auc_score)
        if has_two_classes
        else (0.0, 0.0)
    )

    result: dict[str, Any] = {
        "n_samples": int(len(y_true_binary)),
        "roc_auc": roc_auc,
        "roc_auc_ci95": [ci_lo, ci_hi],
        "pr_auc": pr_auc,
        "f1": f1,
        "brier_score": brier,
        "ece": ece,
    }

    if y_graded is not None and len(y_graded) == len(y_prob):
        scaled_pred = y_prob * 4.0
        mae = round(float(mean_absolute_error(y_graded, scaled_pred)), 4)
        corr = spearmanr(y_graded, y_prob).statistic
        result["mae_on_0_4"] = mae
        result["spearman"] = round(float(corr), 4) if not np.isnan(corr) else 0.0
        # Ranking NDCG@5 over sorted predictions
        order = np.argsort(-y_prob)
        result["ndcg_at_5"] = ndcg_at_k([float(y_graded[i]) for i in order], k=5)

    return result


def check_release_gate(
    candidate_metrics: dict[str, Any],
    baseline_metrics: dict[str, Any],
    primary_metric: str = "roc_auc",
    min_improvement: float = 0.0,
) -> tuple[bool, str]:
    cand_val = float(candidate_metrics.get(primary_metric, 0.0))
    base_val = float(baseline_metrics.get(primary_metric, 0.0))
    diff = round(cand_val - base_val, 4)
    if cand_val >= base_val + min_improvement:
        return True, (
            f"RELEASE GATE PASSED: candidate {primary_metric}={cand_val:.4f} "
            f">= baseline {base_val:.4f} (delta={diff:+.4f})."
        )
    return False, (
        f"RELEASE GATE FAILED: candidate {primary_metric}={cand_val:.4f} "
        f"< baseline {base_val:.4f} (delta={diff:+.4f}). Model will not be promoted."
    )
