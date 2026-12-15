# Model Card — match-model-0.1.0-local_csv

- **Generated (UTC)**: 2026-12-12T14:56:35.468993+00:00
- **Training Mode**: `local_csv`
- **Taxonomy Version**: `onet-esco-curated-1.0.0`
- **Calibration Method**: `isotonic` (fit on separate validation split)
- **Release Gate**: PASSED — RELEASE GATE PASSED: candidate roc_auc=0.6639 >= baseline 0.6310 (delta=+0.0329).

## Intended Use & Scope Boundary
- Produces an **estimated resume-to-JD compatibility score** for job-seeker decision support.
- **Not** an employer ATS simulator, **not** an automated candidate screening/rejection model, and **not** a guarantee of interview selection.

## Grouped Split Sizes (Leakage-Checked)
- Train: `1812`
- Validation / Calibration: `601`
- Locked Test: `587`

## Held-Out Test Metrics Comparison

| Model | ROC-AUC (95% CI) | PR-AUC | F1 | Brier | ECE | Spearman | NDCG@5 |
|---|---|---|---|---|---|---|---|
| Baseline 1 (Skill Overlap) | 0.4277 [0.3859, 0.48] | 0.5392 | 0.4762 | 0.487 | 0.4503 | -0.1364 | 0.3499 |
| Baseline 2 (TF-IDF + BM25) | 0.631 [0.5838, 0.6731] | 0.6942 | 0.0 | 0.4693 | 0.4828 | 0.1932 | 0.4147 |
| Candidate (Calibrated GBDT) | 0.6639 [0.6203, 0.7121] | 0.731 | 0.6922 | 0.2241 | 0.0378 | 0.2498 | 0.6594 |

## Known Limitations
- Weakly supervised or synthetic datasets do not replace a double-annotated human gold test set.
- Taxonomy coverage is curated (`onet-esco-curated-1.0.0`) and should be expanded for niche domains.
- Never infer or use protected characteristics.
