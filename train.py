import argparse
import json
import os
import re
import time

import joblib
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, classification_report, roc_auc_score
from sklearn.model_selection import train_test_split

from engine import FEATURE_COLS, extract_url_features

try:
    from sklearn.frozen import FrozenEstimator
    HAS_FROZEN_ESTIMATOR = True
except ImportError:
    HAS_FROZEN_ESTIMATOR = False


def calibrate_prefit(estimator, X_cal, y_cal):
    if HAS_FROZEN_ESTIMATOR:
        cal = CalibratedClassifierCV(FrozenEstimator(estimator), method="sigmoid")
    else:
        cal = CalibratedClassifierCV(estimator, method="sigmoid", cv="prefit")
    cal.fit(X_cal, y_cal)
    return cal


def ensure_directories(base_dir: str):
    for rel in [
        "data/raw",
        "data/processed",
        "models/url_detector",
        "models/job_fraud_detector",
        "reports",
    ]:
        os.makedirs(os.path.join(base_dir, rel), exist_ok=True)


def train(jobs_csv: str, urls_csv: str, base_dir: str):
    t0 = time.time()
    ensure_directories(base_dir)

    print(f"Loading job postings dataset from: {jobs_csv}")
    df_jobs = pd.read_csv(jobs_csv)
    print(f"  EMSCAD shape: {df_jobs.shape}")

    print(f"Loading malicious URL dataset from: {urls_csv}")
    df_urls = pd.read_csv(urls_csv)
    print(f"  MURL shape: {df_urls.shape}")

    # --- 1. Prepare EMSCAD (Fake Job Postings) ---
    text_cols = ["title", "company_profile", "description", "requirements", "benefits"]
    for col in text_cols:
        if col not in df_jobs.columns:
            df_jobs[col] = ""
        df_jobs[col] = df_jobs[col].fillna("")

    df_jobs["combined_text"] = (
        df_jobs["title"] + " "
        + df_jobs["company_profile"] + " "
        + df_jobs["description"] + " "
        + df_jobs["requirements"] + " "
        + df_jobs["benefits"]
    ).str.lower().apply(lambda x: re.sub(r"\s+", " ", x).strip())

    # --- 2. Prepare MURL (Malicious URLs) ---
    label_col = next(
        (c for c in df_urls.columns if c.lower() in ("type", "label", "result", "class")),
        None,
    )
    if label_col is None:
        raise ValueError(f"Could not find label column in {urls_csv}. Columns: {list(df_urls.columns)}")

    url_col = next((c for c in df_urls.columns if c.lower() == "url"), df_urls.columns[0])
    df_urls["is_malicious"] = (~df_urls[label_col].astype(str).str.lower().isin(["benign", "legitimate", "0"])).astype(int)

    print(f"Extracting URL features for {len(df_urls):,} rows...")
    t_feat = time.time()
    url_features_df = pd.DataFrame([extract_url_features(u) for u in df_urls[url_col]])
    print(f"  Feature extraction done in {time.time() - t_feat:.1f}s")

    # --- 3. Train & Calibrate URL Model ---
    X_url = url_features_df[FEATURE_COLS]
    y_url = df_urls["is_malicious"]

    X_train_url, X_test_url, y_train_url, y_test_url = train_test_split(
        X_url, y_url, test_size=0.2, random_state=42, stratify=y_url
    )

    print("\nTraining URL Fraud Detection Model (HistGradientBoostingClassifier)...")
    url_model = HistGradientBoostingClassifier(random_state=42)
    url_model.fit(X_train_url, y_train_url)

    y_pred_url = url_model.predict(X_test_url)
    y_proba_url = url_model.predict_proba(X_test_url)[:, 1]
    url_roc_auc = float(roc_auc_score(y_test_url, y_proba_url))

    print("\n--- URL Model Evaluation ---")
    print(classification_report(y_test_url, y_pred_url))
    print(f"ROC-AUC: {url_roc_auc:.4f}")

    calibrated_url_model = calibrate_prefit(url_model, X_test_url, y_test_url)
    y_proba_url_cal = calibrated_url_model.predict_proba(X_test_url)[:, 1]
    url_brier = float(brier_score_loss(y_test_url, y_proba_url_cal))
    print(f"URL Brier Score (Calibrated): {url_brier:.4f}")

    # --- 4. Train & Calibrate Job Posting Model ---
    X_job = df_jobs["combined_text"]
    y_job = df_jobs["fraudulent"]

    X_train_job, X_test_job, y_train_job, y_test_job = train_test_split(
        X_job, y_job, test_size=0.2, random_state=42, stratify=y_job
    )

    print("\nVectorizing Job Posting Text (TF-IDF)...")
    tfidf = TfidfVectorizer(max_features=10000, stop_words="english")
    X_train_job_vec = tfidf.fit_transform(X_train_job)
    X_test_job_vec = tfidf.transform(X_test_job)

    print("Training Fake Job Posting Model (LogisticRegression)...")
    job_model = LogisticRegression(class_weight="balanced", random_state=42, max_iter=1000)
    job_model.fit(X_train_job_vec, y_train_job)

    y_pred_job = job_model.predict(X_test_job_vec)
    y_proba_job = job_model.predict_proba(X_test_job_vec)[:, 1]
    job_roc_auc = float(roc_auc_score(y_test_job, y_proba_job))

    print("\n--- Job Posting Model Evaluation ---")
    print(classification_report(y_test_job, y_pred_job))
    print(f"ROC-AUC: {job_roc_auc:.4f}")

    calibrated_job_model = calibrate_prefit(job_model, X_test_job_vec, y_test_job)
    y_proba_job_cal = calibrated_job_model.predict_proba(X_test_job_vec)[:, 1]
    job_brier = float(brier_score_loss(y_test_job, y_proba_job_cal))
    print(f"Job Posting Brier Score (Calibrated): {job_brier:.4f}")

    # --- 5. Save Models and Accuracy Report ---
    url_model_path = os.path.join(base_dir, "models/url_detector/url_model_calibrated.pkl")
    job_model_path = os.path.join(base_dir, "models/job_fraud_detector/job_model_calibrated.pkl")
    tfidf_path = os.path.join(base_dir, "models/job_fraud_detector/tfidf_vectorizer.pkl")
    report_path = os.path.join(base_dir, "reports/accuracy_report.json")

    joblib.dump(calibrated_url_model, url_model_path)
    joblib.dump(calibrated_job_model, job_model_path)
    joblib.dump(tfidf, tfidf_path)

    accuracy_report = {
        "url_model": {
            "roc_auc": round(url_roc_auc, 4),
            "brier_score": round(url_brier, 4),
            "rows": int(len(df_urls)),
        },
        "job_model": {
            "roc_auc": round(job_roc_auc, 4),
            "brier_score": round(job_brier, 4),
            "rows": int(len(df_jobs)),
        },
    }
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(accuracy_report, f, indent=4)

    print(f"\nModels and reports saved successfully in {time.time() - t0:.1f}s!")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train JobGuard AI models.")
    parser.add_argument("--data-dir", default="data/raw", help="Directory containing the CSV datasets.")
    parser.add_argument("--jobs-csv", default=None, help="Path to fake_job_postings.csv")
    parser.add_argument("--urls-csv", default=None, help="Path to Malicious URL Detection.csv")
    args = parser.parse_args()

    base_dir = os.path.dirname(os.path.abspath(__file__))
    jobs_csv = args.jobs_csv or os.path.join(args.data_dir, "fake_job_postings.csv")
    urls_csv = args.urls_csv or os.path.join(args.data_dir, "Malicious URL Detection.csv")

    train(jobs_csv=jobs_csv, urls_csv=urls_csv, base_dir=base_dir)
