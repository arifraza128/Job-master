from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass
from typing import Any

import pandas as pd

EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
PHONE_RE = re.compile(r"(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}")

RESUME_COL_CANDIDATES = (
    "resume", "resume_text", "cv", "cv_text", "candidate_resume", "text_a", "document",
)
JD_COL_CANDIDATES = (
    "job_description", "jd", "jd_text", "job_text", "job", "job_posting", "text_b", "description",
)
LABEL_COL_CANDIDATES = (
    "label", "bucket", "match_bucket", "match_label", "fit", "target", "score", "match_score", "compatibility",
)


@dataclass
class ValidationReport:
    dataset_name: str
    total_rows_raw: int
    rows_after_cleaning: int
    dropped_empty: int
    dropped_duplicates: int
    pii_rows_detected: int
    label_distribution: dict[str, int]
    unique_resume_groups: int
    schema_mapping: dict[str, str]


def _pick_column(columns: list[str], candidates: tuple[str, ...]) -> str | None:
    lower_map = {c.lower(): c for c in columns}
    for cand in candidates:
        if cand in lower_map:
            return lower_map[cand]
    # Substring fallback
    for col in columns:
        cl = col.lower()
        for cand in candidates:
            if cand in cl:
                return col
    return None


def _normalize_label(val: Any) -> tuple[int, float]:
    """
    Normalize heterogeneous dataset labels into:
    - binary_label (0 or 1)
    - graded_label (0.0 to 4.0)
    """
    if isinstance(val, bool):
        return (1 if val else 0), (4.0 if val else 0.0)
    if isinstance(val, (int, float)):
        fval = float(val)
        if fval <= 1.0:
            return (1 if fval >= 0.5 else 0), round(fval * 4.0, 2)
        if fval <= 4.0:
            return (1 if fval >= 2.0 else 0), round(fval, 2)
        if fval <= 100.0:
            return (1 if fval >= 50.0 else 0), round((fval / 100.0) * 4.0, 2)
        return 1, 4.0

    s = str(val).strip().lower()
    if s in {"1", "true", "yes", "same_domain", "same-domain", "match", "good", "good fit", "strong", "high", "very strong"}:
        return 1, 3.5
    if s in {"medium", "partial", "moderate", "potential", "potential fit"}:
        return 1, 2.0
    if s in {"0", "false", "no", "cross_domain", "cross-domain", "no_match", "no fit", "low", "weak", "poor"}:
        return 0, 0.5
    # Bucket strings like "bucket_3", "70-80", etc.
    nums = re.findall(r"\d+(?:\.\d+)?", s)
    if nums:
        num = float(nums[0])
        if num <= 4.0:
            return (1 if num >= 2.0 else 0), num
        return (1 if num >= 50.0 else 0), round((min(num, 100.0) / 100.0) * 4.0, 2)
    return 0, 0.0


def validate_and_standardize_dataframe(
    df: pd.DataFrame,
    dataset_name: str,
    max_rows: int | None = None,
) -> tuple[pd.DataFrame, ValidationReport]:
    raw_count = len(df)
    cols = list(df.columns)
    res_col = _pick_column(cols, RESUME_COL_CANDIDATES)
    jd_col = _pick_column(cols, JD_COL_CANDIDATES)
    lbl_col = _pick_column(cols, LABEL_COL_CANDIDATES)

    if not res_col or not jd_col or not lbl_col:
        raise ValueError(
            f"Could not map required columns for '{dataset_name}'. "
            f"Found columns={cols}, mapped resume={res_col}, jd={jd_col}, label={lbl_col}"
        )

    work = df[[res_col, jd_col, lbl_col]].copy()
    work.columns = ["resume_text", "jd_text", "raw_label"]
    work["resume_text"] = work["resume_text"].fillna("").astype(str).str.strip()
    work["jd_text"] = work["jd_text"].fillna("").astype(str).str.strip()

    # Drop empty / corrupt rows
    valid_mask = (work["resume_text"].str.len() >= 25) & (work["jd_text"].str.len() >= 25)
    dropped_empty = int((~valid_mask).sum())
    work = work[valid_mask].copy()

    # Deduplicate exact resume-JD pairs
    work["pair_hash"] = (work["resume_text"] + "||" + work["jd_text"]).apply(
        lambda s: hashlib.sha256(s.encode("utf-8", errors="ignore")).hexdigest()[:16]
    )
    before_dedup = len(work)
    work = work.drop_duplicates(subset=["pair_hash"]).copy()
    dropped_duplicates = before_dedup - len(work)

    if max_rows and len(work) > max_rows:
        work = work.sample(n=max_rows, random_state=42).reset_index(drop=True)

    # PII audit count (redact before saving any manifests)
    pii_mask = work["resume_text"].str.contains(EMAIL_RE) | work["resume_text"].str.contains(PHONE_RE)
    pii_rows = int(pii_mask.sum())

    # Group ID by normalized resume hash so resume variants never leak across splits
    work["split_group"] = work["resume_text"].apply(
        lambda s: hashlib.sha256(re.sub(r"\s+", " ", s.lower())[:500].encode("utf-8", errors="ignore")).hexdigest()[:12]
    )

    normalized = work["raw_label"].apply(_normalize_label)
    work["label_binary"] = [x[0] for x in normalized]
    work["label_graded"] = [x[1] for x in normalized]

    label_dist = {str(k): int(v) for k, v in work["label_binary"].value_counts().to_dict().items()}
    report = ValidationReport(
        dataset_name=dataset_name,
        total_rows_raw=raw_count,
        rows_after_cleaning=len(work),
        dropped_empty=dropped_empty,
        dropped_duplicates=dropped_duplicates,
        pii_rows_detected=pii_rows,
        label_distribution=label_dist,
        unique_resume_groups=int(work["split_group"].nunique()),
        schema_mapping={"resume_text": res_col, "jd_text": jd_col, "label": lbl_col},
    )
    return work.reset_index(drop=True), report


def load_hf_dataset_as_dataframe(dataset_id: str, split: str = "train", max_rows: int | None = None) -> pd.DataFrame:
    """Load a Hugging Face dataset via datasets.load_dataset with graceful split handling."""
    # pyrefly: ignore[missing-import]
    from datasets import load_dataset

    ds = load_dataset(dataset_id)
    if isinstance(ds, dict):
        chosen_split = split if split in ds else next(iter(ds.keys()))
        hf_split = ds[chosen_split]
    else:
        hf_split = ds

    if max_rows and len(hf_split) > max_rows:
        hf_split = hf_split.shuffle(seed=42).select(range(max_rows))
    return hf_split.to_pandas()


def load_local_csv_datasets(
    data_dir: str = "ml/data/raw",
    max_domain_rows: int = 30_000,
    max_match_rows: int = 3_000,
) -> tuple[pd.DataFrame, pd.DataFrame]:
    """
    Reconstruct domain-compatibility and job-resume-match datasets from local
    cv.csv, job.csv, and matches.csv (skipping heavy embedding columns for CPU efficiency).
    """
    from pathlib import Path

    base = Path(data_dir)
    cv_path = base / "cv.csv"
    job_path = base / "job.csv"
    matches_path = base / "matches.csv"

    for p in (cv_path, job_path, matches_path):
        if not p.exists():
            raise FileNotFoundError(f"Missing required CSV file: {p}")

    # Skip heavy 'embedding' column so 194 MB cv.csv loads quickly on CPU
    cv_df = pd.read_csv(
        cv_path,
        usecols=lambda c: c != "embedding",
        on_bad_lines="skip",
        low_memory=False,
    )
    job_df = pd.read_csv(
        job_path,
        usecols=lambda c: c != "embedding",
        on_bad_lines="skip",
        low_memory=False,
    )
    matches_df = pd.read_csv(matches_path, on_bad_lines="skip", low_memory=False)

    cv_id_col = "candidate_id" if "candidate_id" in cv_df.columns else "cv_id"
    job_id_col = "job_id" if "job_id" in job_df.columns else "jd_id"
    cv_dom_col = next(
        (c for c in ("inferred_category", "domain", "category", "professional_domain", "job_category") if c in cv_df.columns),
        None,
    )
    job_dom_col = next(
        (c for c in ("category", "domain", "professional_domain", "job_category") if c in job_df.columns),
        None,
    )
    job_text_col = "job_text" if "job_text" in job_df.columns else "job_description"

    def _clean_id(val: Any) -> str:
        try:
            return str(int(float(val)))
        except Exception:
            return str(val).strip()

    cv_df[cv_id_col] = cv_df[cv_id_col].apply(_clean_id)
    job_df[job_id_col] = job_df[job_id_col].apply(_clean_id)
    matches_df["candidate_id"] = matches_df["candidate_id"].apply(_clean_id)
    matches_df["job_id"] = matches_df["job_id"].apply(_clean_id)

    cv_keep = [cv_id_col, "resume_text"] + ([cv_dom_col] if cv_dom_col else [])
    job_keep = [job_id_col, job_text_col] + ([job_dom_col] if job_dom_col else [])

    cv_small = cv_df[cv_keep].drop_duplicates(subset=[cv_id_col]).rename(
        columns={cv_id_col: "candidate_id", **( {cv_dom_col: "cv_domain"} if cv_dom_col else {})}
    )
    job_small = job_df[job_keep].drop_duplicates(subset=[job_id_col]).rename(
        columns={job_id_col: "job_id", job_text_col: "jd_text", **({job_dom_col: "job_domain"} if job_dom_col else {})}
    )

    merged = matches_df.merge(cv_small, on="candidate_id", how="inner").merge(
        job_small, on="job_id", how="inner"
    )
    merged["resume_text"] = merged["resume_text"].fillna("").astype(str).str.strip()
    merged["jd_text"] = merged["jd_text"].fillna("").astype(str).str.strip()
    merged = merged[(merged["resume_text"].str.len() >= 25) & (merged["jd_text"].str.len() >= 25)].copy()

    # 1) Domain-compatibility dataset (same-domain = 1 vs cross-domain = 0)
    if "cv_domain" in merged.columns and "job_domain" in merged.columns:
        cv_d = merged["cv_domain"].fillna("").astype(str).str.strip().str.lower()
        jb_d = merged["job_domain"].fillna("").astype(str).str.strip().str.lower()
        domain_label = ((cv_d != "") & (jb_d != "") & (cv_d == jb_d)).astype(int)
    else:
        domain_label = (pd.to_numeric(merged.get("category_score", 0), errors="coerce").fillna(0) > 0.5).astype(int)

    domain_full = pd.DataFrame(
        {
            "resume_text": merged["resume_text"],
            "jd_text": merged["jd_text"],
            "label": domain_label,
        }
    )
    if max_domain_rows and len(domain_full) > max_domain_rows:
        # Stratified sample so minority cross-domain class is well-represented
        pos = domain_full[domain_full["label"] == 1]
        neg = domain_full[domain_full["label"] == 0]
        n_neg = min(len(neg), max_domain_rows // 2)
        n_pos = min(len(pos), max_domain_rows - n_neg)
        domain_full = pd.concat(
            [pos.sample(n=n_pos, random_state=42), neg.sample(n=n_neg, random_state=42)],
            ignore_index=True,
        ).sample(frac=1.0, random_state=42).reset_index(drop=True)

    # 2) Job-resume match dataset using final_score (rescaled to 0-4 rubric scale so top vs bottom tiers are balanced)
    score_col = "final_score" if "final_score" in merged.columns else "raw_score"
    raw_scores = pd.to_numeric(merged[score_col], errors="coerce").fillna(0.0)
    q_low = float(raw_scores.quantile(0.35))
    q_high = float(raw_scores.quantile(0.65))
    s_min = float(raw_scores.quantile(0.02))
    s_max = max(s_min + 1e-6, float(raw_scores.quantile(0.98)))
    scaled_0_4 = (((raw_scores - s_min) / (s_max - s_min)).clip(0.0, 1.0) * 4.0).round(3)

    match_full = pd.DataFrame(
        {
            "resume_text": merged["resume_text"],
            "jd_text": merged["jd_text"],
            "label": scaled_0_4,
            "_raw": raw_scores,
        }
    )
    # Take clear strong matches (>= q_high, mapped > 2.0) vs weak matches (<= q_low, mapped < 2.0)
    hi = match_full[match_full["_raw"] >= q_high].copy()
    lo = match_full[match_full["_raw"] <= q_low].copy()
    hi["label"] = hi["label"].clip(lower=2.2, upper=4.0)
    lo["label"] = lo["label"].clip(lower=0.0, upper=1.8)

    n_half = (max_match_rows or 1200) // 2
    match_balanced = pd.concat(
        [
            hi.sample(n=min(len(hi), n_half), random_state=42),
            lo.sample(n=min(len(lo), n_half), random_state=42),
        ],
        ignore_index=True,
    ).drop(columns=["_raw"]).sample(frac=1.0, random_state=42).reset_index(drop=True)

    return domain_full, match_balanced


def generate_synthetic_datasets(n_samples: int = 160) -> tuple[pd.DataFrame, pd.DataFrame]:
    """
    Generate deterministic, PII-free synthetic resume-JD pairs for CI, unit tests,
    and offline MLDLC verification.
    """
    profiles = [
        {
            "domain": "backend_ml",
            "resume": (
                "Candidate {i}\nEXPERIENCE\nBackend ML Engineer | SynthCorp | Jan 2022 - Present\n"
                "- Built FastAPI REST APIs with PostgreSQL and Docker serving 200 req/sec, cutting latency by 30%.\n"
                "- Trained scikit-learn and pandas NLP pipelines with automated pytest CI/CD.\n"
                "EDUCATION\nB.S. Computer Science | 2018 - 2022\n"
                "SKILLS\nPython, FastAPI, PostgreSQL, SQL, Docker, scikit-learn, pandas, Git, CI/CD, pytest"
            ),
            "good_jd": (
                "Backend & ML Engineer\nRequired Qualifications\n- 2+ years Python, FastAPI, REST APIs\n"
                "- PostgreSQL, SQL, Docker, scikit-learn, pandas\n- Bachelor's degree in Computer Science\n"
                "Preferred Qualifications\n- MLflow, AWS\nKey Responsibilities\n"
                "- Build low-latency FastAPI microservices and reproducible ML pipelines with CI/CD."
            ),
            "partial_jd": (
                "Senior Platform ML Engineer\nRequired Qualifications\n- 5+ years Python, Kubernetes, Terraform, Spark, AWS\n"
                "- FastAPI, PostgreSQL, Docker\nKey Responsibilities\n"
                "- Manage Kubernetes clusters, Spark streaming jobs, and cloud infrastructure."
            ),
        },
        {
            "domain": "frontend_web",
            "resume": (
                "Candidate {i}\nEXPERIENCE\nFrontend Engineer | WebSynth | Mar 2021 - Present\n"
                "- Built responsive React and TypeScript dashboards improving Core Web Vitals by 40%.\n"
                "- Integrated REST APIs and GraphQL endpoints with Next.js and automated testing.\n"
                "EDUCATION\nB.S. Software Engineering | 2017 - 2021\n"
                "SKILLS\nJavaScript, TypeScript, React, Next.js, GraphQL, REST APIs, Git"
            ),
            "good_jd": (
                "Frontend Engineer (React / TypeScript)\nRequired Qualifications\n- 2+ years React, TypeScript, JavaScript, Next.js\n"
                "- Experience integrating REST APIs and GraphQL\nKey Responsibilities\n"
                "- Develop accessible React web interfaces and optimize frontend performance."
            ),
            "partial_jd": (
                "Full Stack Java Engineer\nRequired Qualifications\n- 4+ years Java, Spring Boot, MySQL, React, Docker\n"
                "Key Responsibilities\n- Build Spring Boot backend services and React user interfaces."
            ),
        },
        {
            "domain": "data_analytics",
            "resume": (
                "Candidate {i}\nEXPERIENCE\nData Analyst | MetricSynth | Jun 2021 - Present\n"
                "- Created SQL and Power BI executive dashboards tracking revenue across 12 regions.\n"
                "- Automated weekly Excel and Python pandas reporting pipelines, saving 10 hours/week.\n"
                "EDUCATION\nB.S. Statistics | 2017 - 2021\n"
                "SKILLS\nSQL, Python, pandas, Power BI, Tableau, Excel, Statistics"
            ),
            "good_jd": (
                "Business Intelligence & Data Analyst\nRequired Qualifications\n- 2+ years SQL, Power BI or Tableau, Excel, Statistics\n"
                "- Python pandas for data cleaning\nKey Responsibilities\n"
                "- Build analytics dashboards, run statistical analysis, and automate business reports."
            ),
            "partial_jd": (
                "Data Engineer\nRequired Qualifications\n- 4+ years Apache Spark, Apache Kafka, Apache Airflow, Snowflake, SQL, Python\n"
                "Key Responsibilities\n- Architect real-time Kafka and Spark ETL data warehouses."
            ),
        },
        {
            "domain": "marketing_sales",
            "resume": (
                "Candidate {i}\nEXPERIENCE\nGrowth Marketing Specialist | MarketSynth | Jan 2022 - Present\n"
                "- Managed SEO, SEM, and Google Analytics campaigns increasing qualified leads by 28%.\n"
                "- Maintained Salesforce CRM funnels and partnered with B2B sales teams.\n"
                "EDUCATION\nB.A. Marketing | 2018 - 2022\n"
                "SKILLS\nDigital Marketing, SEO, Google Analytics, Salesforce, B2B Sales, Excel"
            ),
            "good_jd": (
                "Digital Marketing Manager\nRequired Qualifications\n- 2+ years Digital Marketing, SEO, Google Analytics, Salesforce CRM\n"
                "Key Responsibilities\n- Lead campaign management, SEO growth, and B2B lead conversion funnels."
            ),
            "partial_jd": (
                "Financial Analyst\nRequired Qualifications\n- 3+ years Financial Analysis, Financial Modeling, Accounting, Excel\n"
                "Key Responsibilities\n- Build quarterly financial models and GAAP variance reports."
            ),
        },
    ]

    match_rows: list[dict[str, Any]] = []
    domain_rows: list[dict[str, Any]] = []

    for i in range(n_samples // 4):
        for p_idx, prof in enumerate(profiles):
            res_text = prof["resume"].format(i=f"{p_idx}_{i}")
            # Strong same-domain match (label 1, graded 4.0)
            match_rows.append({"resume_text": res_text, "jd_text": prof["good_jd"], "label": 4.0})
            domain_rows.append({"resume_text": res_text, "jd_text": prof["good_jd"], "label": 1})

            # Partial / weaker same-domain match (label 0 or 1, graded 1.5)
            match_rows.append({"resume_text": res_text, "jd_text": prof["partial_jd"], "label": 1.5})

            # Cross-domain mismatch (label 0, graded 0.0)
            other_prof = profiles[(p_idx + 2) % len(profiles)]
            match_rows.append({"resume_text": res_text, "jd_text": other_prof["good_jd"], "label": 0.0})
            domain_rows.append({"resume_text": res_text, "jd_text": other_prof["good_jd"], "label": 0})

    return pd.DataFrame(domain_rows), pd.DataFrame(match_rows)
