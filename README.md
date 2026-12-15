# AI Resume ATS Analyzer & Optimizer

A CPU-first, evidence-based system for comparing a resume with a job description, explaining strengths and gaps, auditing document parseability separately from job fit, and regenerating truthful, ATS-readable resumes (LaTeX, DOCX, PDF) only from verified or user-confirmed facts.

> **Important Product Positioning**
> This product estimates resume-to-JD compatibility (**Job Match Estimate**) and checks document extraction quality (**Resume Parseability**). It does **not** reproduce the confidential scoring rules of any employer ATS (Greenhouse, Workday, Taleo, iCIMS, etc.) and never predicts or guarantees an interview or hiring decision.

## Architecture

```mermaid
flowchart LR
    UI["React + Vite Frontend"] --> API["FastAPI REST API"]
    API --> SEC["Upload Validator & Sanitizer"]
    SEC --> PARSER["Document Parser (PyMuPDF / python-docx / TXT)"]
    PARSER --> NLP["Skill Taxonomy & Evidence Mapper"]
    NLP --> SCORE["Job Match Estimator + Parseability Audit"]
    SCORE --> ML["Calibrated ML & Domain Auxiliary Models"]
    SCORE --> SUGG["Truthful Recommendations Engine"]
    SUGG --> GEN["Resume Generator (LaTeX / DOCX / PDF) + Re-Parse"]
    API --> DB[("PostgreSQL / SQLite Metadata Store")]
    ML --> REG["MLflow / Versioned Manifests"]
```

## Repository Layout

```text
Resume_ATS_checker/
├── frontend/                  # React + Vite + TypeScript UI (7 product screens)
├── backend/
│   └── app/
│       ├── api/               # FastAPI routes, Pydantic schemas, rate limits
│       ├── core/              # Settings, privacy-safe logging, security helpers
│       ├── db/                # SQLAlchemy models & verified deletion/purge
│       ├── parser/            # Safe PDF/DOCX/TXT extraction & parseability audit
│       ├── nlp/               # Versioned skill taxonomy, JD parser, evidence spans
│       ├── scoring/           # 7-component Job Match Estimate, TF-IDF/BM25, anti-gaming
│       └── generator/         # Truthful suggestions, diff, LaTeX/DOCX/PDF export & re-parse
├── ml/
│   ├── data/                  # Dataset manifests & dataset register (no private resumes in Git)
│   ├── pipelines/             # Ingestion, validation, grouped splits, baselines, training, calibration
│   ├── evaluation/            # Metrics, confidence intervals, slice checks, release gates
│   └── models/                # Versioned model artifacts & model card
├── tests/
│   ├── unit/                  # Parser, taxonomy, scoring, generator, deletion unit tests
│   ├── integration/           # Full upload -> parse -> score -> suggest -> generate -> delete flow
│   └── security/              # Malformed PDF, DOCX zip bomb, prompt injection, hidden text, purge
├── demo_data/                 # Synthetic, PII-free demo resumes & job descriptions
├── docs/                      # PRD, Dataset Register, Threat Model, Annotation Rubric
├── infra/docker/              # Backend & frontend Dockerfiles
├── .github/workflows/         # CI workflow (lint, tests, security, model gate)
├── docker-compose.yml         # Local multi-service environment
└── SECURITY.md                # Security policy & vulnerability reporting
```

## Datasets Supported

Configured in `ml/pipelines/` and tracked in [docs/DATASET_REGISTER.md](docs/DATASET_REGISTER.md):
1. **`0xnbk/resume-domain-classifier-v1-en`** — Used strictly as an **auxiliary domain-compatibility classifier** and cross-domain negative source (not as fine-grained job-fit ground truth).
2. **`ArifRaza123/job-resume-matching-bucket`** — Used for exploratory ranking baselines, feature analysis, and structured match modeling after schema validation, deduplication, and grouped splitting.
3. **Versioned Skill Taxonomy (`taxonomy-v1.0.0`)** — Inspired by O*NET / ESCO canonical skill and synonym mappings.

## Quick Start (Local CPU-First)

### 1. Backend
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt
uvicorn backend.app.main:app --reload --port 8000
```

### 2. Run Tests
```powershell
pytest -v
```

### 3. Run ML Pipeline
```powershell
# Offline smoke test with synthetic grouped data
python -m ml.pipelines.train_pipeline --mode synthetic

# Full Hugging Face training with both datasets
python -m ml.pipelines.train_pipeline --mode huggingface --domain-dataset 0xnbk/resume-domain-classifier-v1-en --match-dataset ArifRaza123/job-resume-matching-bucket
```

### 4. Frontend
```powershell
cd frontend
npm install
npm run dev
```

### 5. Docker Compose
```powershell
docker compose up --build
```
