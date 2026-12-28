"""Declarative source registry. Secrets are referenced by environment variable name only."""
import os
from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class SourceConfig:
    source_id: str
    source_name: str
    source_type: str
    enabled: bool
    categories: tuple[str, ...]
    attribution: str | None = None
    credential_env: tuple[str, ...] = ()
    url: str | None = None
    availability_note: str = ""
    intended_use: str = ""
    license_note: str = "Verify current terms before use or redistribution."
    implementation_status: str = "not_integrated"

    def credentials_available(self, environ=None):
        environ = environ or os.environ
        return all(bool(environ.get(name)) for name in self.credential_env)


DEFAULT_SOURCES = {
    "csv_json": SourceConfig("csv_json", "CSV/JSON Import", "file", True,
        ("job", "internship", "hackathon", "competition", "event", "workshop", "certification"),
        url=None, availability_note="Local import; data owner must be authorized to use the file.",
        intended_use="Authorized dataset imports and administrator-curated feeds.", implementation_status="implemented"),
    "huggingface_25k": SourceConfig("huggingface_25k", "Hugging Face - 25K Job Postings", "dataset_csv", False,
        ("job",), url="https://huggingface.co/datasets/wleeaf/career-site-job-postings-sample",
        availability_note="Dataset viewer currently shows 25K rows; CSV is available from the dataset repository.",
        intended_use="Pipeline ingestion, schema mapping, transformations, and testing.",
        license_note="CC BY-NC-SA 4.0. Non-commercial and share-alike conditions; do not use for commercial production distribution without suitable rights.",
        implementation_status="generic_csv_import_only_not_downloaded"),
    "kaggle_fake_jobs": SourceConfig("kaggle_fake_jobs", "Kaggle - Fake Job Postings", "research_dataset", False,
        ("job",), url="https://www.kaggle.com/competitions/fake-job-posting/data",
        availability_note="Kaggle page reports 17,599 postings; download/access may require Kaggle account or competition access.",
        intended_use="Job-description fraud research and testing; fraud labels are not URL/domain scam predictions.",
        license_note="Kaggle page currently identifies the dataset license as MIT; confirm competition access and dataset terms at download time.",
        implementation_status="generic_csv_import_only_not_downloaded"),
    "onet": SourceConfig("onet", "O*NET Database", "taxonomy_dataset", False, ("job",),
        url="https://www.onetcenter.org/database.html",
        availability_note="CSV, Excel, JSON, SQL, RDF and web services are offered. Current production version is 31.1; PDF references 31.0.",
        intended_use="Occupation taxonomy, job-title and skill normalization, recommendation features.",
        license_note="Database content is generally CC BY 4.0, with listed exceptions; preserve attribution and inspect the current license exceptions.",
        implementation_status="not_downloaded_or_integrated"),
    "esco": SourceConfig("esco", "ESCO", "taxonomy_dataset", False, ("job",),
        url="https://esco.ec.europa.eu/en/use-esco/download",
        availability_note="Custom download requires selecting content/version/language/format, accepting the privacy statement, and entering an email.",
        intended_use="Occupation taxonomy, skill synonyms, qualifications and matching.",
        license_note="ESCO classification can be reused subject to Commission conditions; acknowledge ESCO and label modified/adapted versions.",
        implementation_status="download_not_performed_and_not_integrated"),
    "greenhouse": SourceConfig("greenhouse", "Greenhouse Job Board API", "job_board_api", True,
        ("job",), credential_env=("GREENHOUSE_BOARD_TOKEN",), url="https://docs.greenhouse.io/job-board.html",
        availability_note="Published jobs for a configured employer board; not a universal search API.",
        intended_use="Real job ingestion from participating/configured employers.", implementation_status="connector_implemented_board_token_required"),
    "lever": SourceConfig("lever", "Lever Postings API", "job_board_api", True,
        ("job",), credential_env=("LEVER_SITE",), url="https://github.com/lever/postings-api",
        availability_note="Published postings for a configured employer site; site availability varies.",
        intended_use="Real job ingestion from configured employers.", implementation_status="connector_implemented_site_required"),
    "adzuna": SourceConfig("adzuna", "Adzuna API", "job_search_api", True,
        ("job",), credential_env=("ADZUNA_APP_ID", "ADZUNA_APP_KEY"), url="https://developer.adzuna.com/",
        availability_note="Authenticated API; plan, region, limits, and display conditions apply.",
        intended_use="Additional job ingestion and search data.",
        license_note="Check plan and commercial license. Displayed listings require Adzuna attribution; live listings must be refreshed and closed jobs removed.",
        implementation_status="one_page_connector_implemented_credentials_and_terms_required"),
    "remotive": SourceConfig("remotive", "Remotive API", "remote_job_api", False,
        ("job",), url="https://remotive.com/remote-jobs/api",
        availability_note="API documents sharing jobs with attribution/link-back and a 24-hour delay; its terms prohibit certain third-party job-board submissions.",
        intended_use="Optional remote job ingestion only after confirming Job Master distribution fits Remotive terms.",
        license_note="Permission/terms review required before third-party product use; link the original Remotive URL and name Remotive as source.",
        implementation_status="not_implemented_permission_review_required"),
}


def get_source(source_id, *, registry=None):
    registry = registry or DEFAULT_SOURCES
    try:
        return registry[source_id]
    except KeyError as exc:
        raise ValueError(f"Unknown source: {source_id}") from exc
