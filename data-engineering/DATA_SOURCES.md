# Page 2–3 data source review

Review date: 2026-12-24. Page 2–3 name possible sources and describe their intended use. They do not include the dataset files themselves. No real job-posting dataset has been uploaded yet. Two O*NET 31.1 skill taxonomy CSVs have been uploaded and imported; each file status is recorded below. Local CSV/JSON/JSONL ingestion is ready for authorized files after schema inspection.

## Listed sources and current workspace status

| Source named in PDF | PDF volume / access note | Intended use from PDF | What exists here | Required action / restriction |
|---|---|---|---|---|
| Hugging Face — 25K Job Postings | The current viewer reports 25K rows. Dataset card identifies `CC BY-NC-SA 4.0`. | Ingestion, mapping, transformation, testing. | Generic CSV/JSONL importer plus an explicit column map are implemented; dataset not downloaded. | Suitable for non-commercial testing subject to attribution/share-alike terms. Do not distribute as a commercial production feed without suitable rights. Columns currently shown include `ats`, `company_name`, `title`, `department`, `employment_type`, `workplace_type`, `city`, `region`, `country_code`, `posted_at`, `salary_min`, `salary_max`, `salary_currency`, `salary_period`, `url`. |
| Kaggle ? Fake Job Postings | Kaggle reports 17,599 postings; access can depend on Kaggle/competition account. Current page shows MIT. | Job-description fraud research/testing. | The uploaded `job_postings_sample_submission.csv` is a 5,599-row submission template with only `id` and `fraudulent`, not the postings dataset. A research-only importer is implemented and preserves the `fraudulent` value separately from URL risk. | Add `job_postings_train.csv` for labeled postings and optionally `job_postings_test.csv`. |
| O*NET Database | PDF refers to 31.0. O*NET now lists 31.1 as current production. CSV, Excel, JSON, SQL, RDF and web services are available. | Occupation taxonomy, skills and recommendation features. | `essential_skills.csv` (18,200 source rows) and `software_skills.csv` (31,821 source rows) received and imported. Occupation Data and Job Titles files were not uploaded. | Select relevant occupation/title files if needed, record version and attribution, and review license exceptions. Most database content is CC BY 4.0. |
| ESCO | Download package is selected by content, version, language and format. The download flow asks the user to accept the privacy statement and provide an email. | Skill taxonomy, synonyms and matching. | Not downloaded or integrated. | Choose package/version and download through ESCO's flow. Acknowledge ESCO in applications and identify adapted versions. |
| Greenhouse Job Board API | Published postings for configured employer board tokens; not a universal search API. | Real jobs from participating employers. | Connector implemented; requires configured public board token. | Configure employer boards you are authorized to ingest. Public GET access can still be rate limited. |
| Lever Postings API | Published postings for configured employer sites. | Real jobs from configured employers. | Connector implemented; requires a configured Lever site. | Supply permitted site names and check fields/availability per employer. |
| Adzuna API | Authenticated API. Plan, geography, rate and display conditions apply. | Additional job ingestion/search data. | One-page connector implemented; requires `ADZUNA_APP_ID` and `ADZUNA_APP_KEY`. | Confirm the applicable plan/license. Current terms require Adzuna display attribution for displayed listings, refreshing live listings, and removing closed listings; commercial uses can require a commercial license. |
| Remotive API (optional) | API page allows sharing with conditions and says listings are delayed 24 hours. | Optional remote jobs. | Not implemented. | Review terms for Job Master's destination before integration. Remotive requires linking to the source listing and attribution; its page also restricts submission to certain third-party job websites. |

## Page 3 target volumes

| Data group | PDF target | Current status |
|---|---:|---|
| Real/sample job postings | 25,000+ where access/license allow | No real postings dataset is present yet. The uploaded Kaggle file is only a submission template, not postings. The HF source is a 25K sample, but its non-commercial/share-alike license must be respected. |
| Synthetic opportunities | 100,000 | Generated under `datasets/synthetic/opportunities.jsonl`; exact category and 70/15/10/5 quality counts verified. |
| Synthetic candidate profiles | 10,000 | Generated under `datasets/synthetic/candidate_profiles.jsonl`; all labelled synthetic/test. |
| Synthetic job descriptions | 10,000 | Generated under `datasets/synthetic/job_descriptions.jsonl`; all labelled synthetic/test. |
| Structured synthetic resume texts | 10,000 | Generated under `datasets/synthetic/resume_texts.jsonl`; all labelled synthetic/test. |
| Synthetic PDF resumes | At least 200 | 200 generated; PDF parser opened a generated sample successfully. |
| Synthetic DOCX resumes | At least 200 | 200 generated; DOCX ZIP integrity checked. |

The 100,000 opportunity split and quality mix have been generated and verified: 35,000 jobs; 20,000 internships; 10,000 hackathons; 8,000 coding/technical competitions; 8,000 technical events; 7,000 workshops; 12,000 certifications/learning; 70,000 complete; 15,000 missing optional fields; 10,000 duplicate-characteristic cases; and 5,000 intentionally invalid records.

- Generated the full synthetic target set: 100K opportunities, 10K profiles, 10K job descriptions, 10K resume texts, and 200 each PDF/DOCX. Outputs are local and Git-ignored.
## Changes made after this review

- Replaced the source registry's four-entry list with all eight sources from PDF pages 2–3 and their use/access/license cautions.
- Corrected the README: Adzuna is implemented as a one-page connector, not merely documented.
- Added Greenhouse board-name lookup and mappings for common `absolute_url`, `workplace_type`, and Lever millisecond timestamps.
- Preserved Kaggle's `fraudulent` label as research metadata only; it is never interpreted as URL risk.
- Updated O*NET's version note to distinguish the PDF's 31.0 reference from the current 31.1 release.
- Imported the uploaded O*NET 31.1 Essential Skills and Software Skills CSVs into standardized local files and wrote an import manifest with row counts and source-file SHA-256 hashes.

## Primary references

- [Hugging Face dataset](https://huggingface.co/datasets/wleeaf/career-site-job-postings-sample)
- [Kaggle Fake Job Posting Detection](https://www.kaggle.com/competitions/fake-job-posting/data)
- [O*NET database and releases](https://www.onetcenter.org/database.html)
- [O*NET license agreements](https://www.onetcenter.org/license_agreements.html)
- [ESCO download](https://esco.ec.europa.eu/en/use-esco/download)
- [ESCO reuse FAQ](https://esco.ec.europa.eu/en/about-esco/faq)
- [Greenhouse Job Board API](https://docs.greenhouse.io/job-board.html)
- [Lever Postings API](https://github.com/lever/postings-api)
- [Adzuna API](https://developer.adzuna.com/)
- [Adzuna API terms](https://developer.adzuna.com/docs/terms_of_service)
- [Remotive API](https://remotive.com/remote-jobs/api)


The generated 100K synthetic opportunity file was run through the chunked pipeline in dry-run mode: 100,000 fetched/transformed in 100 chunks, 5,000 intentionally invalid rejected, 9,999 intentional duplicate records detected, 85,001 unique records retained, and zero publication-eligible because all synthetic data is test-only and link status remained unverified. The actual report is [last_synthetic_dry_run.json](datasets/synthetic/last_synthetic_dry_run.json); duration was about 23 seconds in this local environment.
