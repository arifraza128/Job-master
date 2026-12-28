# Job Master Data Engineering

This folder is a standalone data engineering starter built in the current workspace. The supplied PDF describes a much larger Job Master product, but no Job Master repository or its existing scam detector, ATS checker, Node service, or database was present here. This implementation therefore provides a local pipeline boundary that can later be connected to those systems.

## Implemented locally

- Canonical opportunity model, enums, and required-field validation.
- Source file ingestion for CSV and JSON with explicit field mappings.
- Optional Greenhouse and Lever public job-board connectors and one-page Adzuna API connector (network calls only when invoked).
- Declarative source registry, credentials by environment-variable reference, and bounded retry with jitter for transient API failures.
- Bronze raw JSONL, Silver standardized/validated, quarantine metadata, and policy-filtered Gold JSONL layers partitioned by UTC date, source, and run.
- Deterministic text, skill, date, and URL normalization.
- Batch duplicate checks by source ID, canonical URL, and content fingerprint.
- Conservative risk policy: absent inference remains `unverified`; suspicious predictions are not publication eligible.
- Seeded, chunked synthetic opportunity generator with the PDF's 100,000-record category distribution and `.invalid` URLs.
- Manual CLI and JSON run report.
- Source/license/access comparison for every source on PDF pages 2–3 in [DATA_SOURCES.md](DATA_SOURCES.md).

## Run a local import

From the workspace root:

```powershell
python -m data_engineering.scripts.run_pipeline --source csv --input .\sample_jobs.csv --dry-run
python -m data_engineering.scripts.run_pipeline --source json --input .\sample_jobs.json --limit 100
```

CSV/JSON/JSONL import expects `title`, `organization` (or `company`), and optionally `id`, `description`, `location`, `applicationUrl` (or `url`), `postedAt`, `requiredSkills`, and `preferredSkills`. Use `--mapping mapping.json` to map different column names. Raw source rows are written under `data/bronze/opportunities/year=.../month=.../day=.../source=.../run=....jsonl` unless `--dry-run` is used.

Public board connectors can be called with `--source greenhouse --board-token TOKEN`, `--source lever --site SITE`, or `--source adzuna --keywords Python --location India`. Tokens/site names can also be configured via environment variables; no secrets are included in this repository. Adzuna requires API credentials and terms review.
The Hugging Face sample has a preset field map: `python -m data_engineering.scripts.run_pipeline --source huggingface --input .\career_site_jobs.csv --dry-run`. Its CC BY-NC-SA terms still apply. Adzuna supports bounded pagination with `--pages N`.

## Generate synthetic data

```powershell
python -c "from data_engineering.synthetic import generate; from data_engineering.storage import json_default; import json; batches=generate(100000, seed=42); f=open('synthetic.jsonl','w',encoding='utf-8'); [f.write(json.dumps(x.to_dict(),default=json_default)+'\\n') for b in batches for x in b]; f.close()"
```

Generation yields batches and marks every record `isSynthetic=true`, `dataEnvironment=test`, and `sourceName=synthetic_generator`. The pipeline's publication eligibility function excludes these records.

## Import the uploaded O*NET skill files

After placing `essential_skills.csv` and `software_skills.csv` under `datasets/incoming/onet_31_1/`, run:

```powershell
python -m data_engineering.scripts.import_onet
```

Standardized taxonomy CSVs and an import manifest are written under `datasets/incoming/onet_31_1/processed/`. The uploaded dataset files and generated derivatives are Git-ignored.

## Generate the PDF synthetic test datasets

```powershell
python -m data_engineering.scripts.generate_synthetic_datasets
```

This writes 100,000 opportunities, 10,000 candidate profiles, 10,000 separate job descriptions, 10,000 structured resume texts, and 200 each of PDF and DOCX resumes under `datasets/synthetic/`. Use `--help` to override counts, seed, output folder, and chunk size. Generation is opt-in because the outputs are large; these files are Git-ignored.

Stream a report over a JSONL dataset without loading it all into memory:

```powershell
python -m data_engineering.scripts.profile_dataset .\datasets\synthetic\opportunities.jsonl --output .\datasets\synthetic\opportunity_report.json
```

Optional S3 and MongoDB adapters are available behind `DATA_ENGINEERING_S3_BUCKET` / AWS SDK credentials and `MONGODB_URI`. Example `run_pipeline.py --storage-backend s3` and `--load-mongodb` options require those services and are not exercised against production here. The publication gate skips synthetic, unverified, and risky records.

## Implementation status against the PDF

| PDF phase | Status in this workspace |
|---|---|
| Phase 0 repository audit | Completed: workspace had no existing Job Master code to preserve or integrate. |
| Phase 1 unified model | Implemented with Pydantic v2 schema validation plus the canonical dataclass model. |
| Phase 2 source connectors | CSV/JSON, Greenhouse, Lever, and one-page Adzuna implemented. Remotive remains disabled pending terms review; other non-job opportunity feeds need authorized sources. |
| Phase 3 licensed real dataset import | O*NET Essential Skills and Software Skills imported. Kaggle upload is only the sample-submission template; `job_postings_train.csv` is still needed. HF and ESCO are not downloaded. |
| Phase 4 synthetic opportunities | 100K dataset generated with exact PDF category counts and exact 70/15/10/5 quality mix; all records marked synthetic/test. |
| Phase 5 synthetic resumes and job descriptions | 10K profiles, 10K job descriptions, 10K resume texts, and 200 PDF/DOCX each generated and locally verified. |
| Phases 5-9 ingest/bronze/silver/quality/dedup | Local manual pipeline, raw/standardized/validated/quarantine/curated storage, normalization, quality classification, and batch dedup implemented. Optional S3 storage adapter added; no bucket configured. |
| Phase 10 scam detector | Policy interface only; existing model unavailable, so records remain unverified. |
| Phases 11-12 gold/MongoDB | Gold publication gate and MongoDB bulk-upsert/index adapter implemented; no MongoDB URI or Job Master collection schema configured. |
| Phase 13 PostgreSQL analytics | Pending. |
| Phase 14 ATS | Pending; existing ATS implementation was not present. |
| Phase 15 recommendations | Pending. |
| Phase 16 MERN integration | Pending; no MERN repository was present. |
| Phases 17-23 orchestration/cloud/CI/monitoring/scale/docs | Manual CLI, streaming dataset profiler, optional S3/MongoDB adapters, and docs exist; scheduled orchestration, Terraform/deployment, CI, Prometheus/Grafana, large-scale benchmarks, and production verification remain pending. |

No live sources, cloud services, or production database were called. This is not an end-to-end production Job Master deployment.


## Import Kaggle Fake Job Postings

Put `job_postings_train.csv` in `datasets/incoming/fake_job_postings/`, then run:

```powershell
python -m data_engineering.scripts.import_fake_job_postings
```

The importer rejects `job_postings_sample_submission.csv`, writes a research-only JSONL and manifest, and never converts the dataset's `fraudulent` label into URL-risk status. The training CSV has not been uploaded yet, so this import is currently blocked.

## Docker and AWS scaffolding

Build the pipeline image from the workspace root with `docker build -f data_engineering/Dockerfile -t job-master-data-engineering .`. The image starts the manual pipeline CLI; provide data volumes and environment configuration when running it. A private S3 bucket and prefix-scoped IAM policy are described in `infra/terraform/s3/`. Terraform has not been initialized, planned, or applied because AWS account/role details are not configured. Do not treat the example tfvars as real credentials.
