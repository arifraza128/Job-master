# Dataset Register & Legal/Privacy Gate

> Checked: 12 December 2026. Dataset cards, access conditions, licenses, and upstream source terms must be re-verified before commercial training or redistribution.

| Dataset | Source URL | License (Listed) | Permitted Use in This Project | PII Status | Known Limitations & Caution |
|---|---|---|---|---|---|
| **0xnbk Resume Domain Classifier** | `https://huggingface.co/datasets/0xnbk/resume-domain-classifier-v1-en` | Apache-2.0 | Auxiliary domain-compatibility classifier (same-domain vs cross-domain) & cross-domain negative examples; pipeline smoke test. | Synthetic resumes derived from job postings; audit before redistribution. | Binary domain label is **not** fine-grained skill/experience relevance ground truth. Never train the full Job Match score solely on this label. |
| **ArifRaza123 Job-Resume Matching Bucket** | `https://huggingface.co/datasets/ArifRaza123/job-resume-matching-bucket` | Review HF dataset card prior to release | Exploratory ranking baseline, structured feature analysis, and weak-supervision/bucketed match modeling. | Must run PII & duplicate audit on ingestion. | Inspect raw columns, deduplicate near-identical resumes/JDs, group splits by resume & job ID to prevent leakage. Do not treat synthetic/engineered labels as unbiased human truth. |
| **O*NET / ESCO Reference Taxonomy** | `https://www.onetcenter.org/database.html` / `https://esco.ec.europa.eu/` | CC BY 4.0 / EC Reuse Policy | Versioned skill canonicalization, synonym mapping, and transferable-skill graph (`taxonomy-v1.0.0`). | None (reference taxonomy). | Supplement for regional/local terminology (e.g., India/global tech roles). |
| **Synthetic Demo Fixtures** | Local (`demo_data/`) | Project MIT | Unit/integration tests, CI pipeline smoke tests, local UI demo. | 100% synthetic (no real PII). | For functional testing only, not model evaluation claims. |

## Mandatory Data Governance Rules
1. Never commit raw private resumes or real candidate PII to Git.
2. Every training run must record a dataset manifest (dataset name, revision/hash, retrieval date, row count, split counts, deduplication stats, label distribution).
3. Always use **grouped splits** (grouped by candidate/resume hash and job hash) so near-duplicate variants never leak across train/validation/test.
4. Never tune hyperparameters on the locked test split.
