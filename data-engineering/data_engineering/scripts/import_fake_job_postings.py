"""Import Kaggle's labeled Fake Job Postings CSV as research-only records."""
import argparse
import csv
import json
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from ..models import LinkRiskStatus
from ..transform import from_source

REQUIRED = {"id", "title", "description", "fraudulent"}
MAPPING = {"sourceOpportunityId": "job_id", "description": ["company_profile", "description", "requirements", "benefits"],
    "employmentType": "employment_type", "experienceLevel": "required_experience", "education": "required_education",
    "salary": "salary_range", "workMode": "telecommuting"}


def import_research_csv(input_path, output_dir):
    input_path, output_dir = Path(input_path), Path(output_dir)
    with input_path.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream)
        columns = set(reader.fieldnames or ())
        if columns <= {"id", "fraudulent"} or not REQUIRED <= columns:
            raise ValueError("This is not the labeled postings CSV. Expected job_postings_train.csv with id, title, description, and fraudulent columns; sample_submission.csv is only a template.")
        rows = list(reader)
    output_dir.mkdir(parents=True, exist_ok=True)
    output_path = output_dir / "fake_job_postings_research.jsonl"
    counts = Counter()
    with output_path.open("w", encoding="utf-8", newline="\n") as stream:
        for raw in rows:
            record = from_source(raw, "kaggle_fake_jobs", "Kaggle Fake Job Postings", category="job", mapping=MAPPING)
            record.linkRiskStatus = LinkRiskStatus.UNVERIFIED
            record.dataQualityStatus = "research_only"
            counts[str(record.sourceMetadata.get("researchLabel", "missing"))] += 1
            stream.write(json.dumps(record.to_dict(), default=lambda value: value.isoformat(), ensure_ascii=False) + "\n")
    manifest = {"source": "Kaggle Fake Job Postings", "input": input_path.name, "importedAt": datetime.now(timezone.utc).isoformat(),
        "rows": len(rows), "researchLabelCounts": dict(counts), "linkRiskStatus": "unverified",
        "publication": "research_only_not_loaded_to_gold_or_production", "output": output_path.name,
        "licenseNote": "Kaggle page identifies MIT; verify competition access and license at download time.",
        "sourceUrl": "https://www.kaggle.com/competitions/fake-job-posting/data"}
    manifest_path = output_dir / "fake_job_postings_manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest


def main():
    root = Path(__file__).resolve().parents[2]
    folder = root / "datasets" / "incoming" / "fake_job_postings"
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", default=str(folder / "job_postings_train.csv"))
    parser.add_argument("--output", default=str(folder / "processed"))
    args = parser.parse_args()
    print(json.dumps(import_research_csv(args.input, args.output), indent=2))


if __name__ == "__main__":
    main()
