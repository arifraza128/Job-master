import tempfile
import unittest
import json
import zipfile
from pydantic import ValidationError
from pathlib import Path

from data_engineering.dedup import deduplicate
from data_engineering.models import Opportunity
from data_engineering.pipeline import run
from data_engineering.pipeline import run_stream
from data_engineering.retry import retry
from data_engineering.risk import classify_prediction, eligible_for_publication
from data_engineering.sources import load_file
from data_engineering.synthetic import DISTRIBUTION, generate
from data_engineering.synthetic_assets import generate_dataset
from data_engineering.scripts.import_fake_job_postings import import_research_csv
from data_engineering.storage_mongodb import MongoOpportunityLoader
from data_engineering.storage_s3 import S3JsonlStorage
from data_engineering.analytics.dataset_report import profile_jsonl
from data_engineering.schemas.opportunity import OpportunitySchema
from data_engineering.taxonomy.skill_normalizer import SkillTaxonomy
from data_engineering.dataset_profiles import HUGGINGFACE_25K_MAPPING
from data_engineering.transform import normalize_skills, normalize_url
from data_engineering.transform import from_source, parse_datetime


class PipelineTests(unittest.TestCase):
    def test_normalization_preserves_meaningful_query(self):
        self.assertEqual(normalize_url("HTTPS://Example.com/jobs/?utm_source=x&job=42#top"),
                         "https://example.com/jobs?job=42")
        self.assertEqual(normalize_skills("k8s; AWS, GCP"),
                         ["Kubernetes", "Amazon Web Services", "Google Cloud Platform"])

    def test_pipeline_stores_raw_and_reports_rejections(self):
        with tempfile.TemporaryDirectory() as directory:
            result = run([{"id": "1", "title": "Engineer", "company": "Example", "url": "https://jobs.example/1"},
                          {"id": "2", "company": "Missing title"}], source_id="fixture",
                         source_name="Fixture", storage_root=directory)
            self.assertEqual(result["fetched"], 2)
            self.assertEqual(result["rejected"], 1)
            self.assertEqual(result["status"], "success_with_warnings")
            self.assertTrue(Path(result["rawPath"]).is_file())

    def test_duplicate_is_idempotently_detected(self):
        base = dict(opportunityId="1", sourceOpportunityId="x", sourceId="s", sourceName="n",
                    sourceCategory="job", title="Engineer", organization="Example", description="Useful role",
                    category="job", canonicalUrl="https://example.test/job")
        first = Opportunity(**base)
        second = Opportunity(**{**base, "opportunityId": "2", "sourceOpportunityId": "y"})
        accepted, duplicates = deduplicate([first, second])
        self.assertEqual(len(accepted), 1)
        self.assertEqual(len(duplicates), 1)

    def test_unverified_and_synthetic_are_not_publishable(self):
        self.assertEqual(classify_prediction(), "unverified")
        self.assertEqual(classify_prediction("fraud", 0.9), "potentially_risky")
        record = Opportunity(opportunityId="1", sourceOpportunityId="1", sourceId="s", sourceName="s",
            sourceCategory="job", title="Engineer", organization="Example", description="",
            category="job", isSynthetic=True, dataEnvironment="test", linkRiskStatus="no_risk_detected")
        self.assertFalse(eligible_for_publication(record))

    def test_synthetic_generator_distribution_and_labels(self):
        items = [item for chunk in generate(100_000, seed=3, chunk_size=777) for item in chunk]
        self.assertEqual(len(items), 100_000)
        counts = {category: sum(item.category == category for item in items) for category in DISTRIBUTION}
        self.assertEqual(counts, DISTRIBUTION)
        self.assertTrue(all(item.isSynthetic and item.dataEnvironment == "test" for item in items))
        self.assertTrue(all(".invalid/" in item.applicationUrl for item in items))
        quality = {case: sum(item.sourceMetadata["syntheticQualityCase"] == case for item in items)
                   for case in ("complete", "missing_optional", "duplicate_characteristics", "intentionally_invalid")}
        self.assertEqual(quality, {"complete": 70_000, "missing_optional": 15_000,
                                   "duplicate_characteristics": 10_000, "intentionally_invalid": 5_000})
        self.assertEqual(items[0].postedAt, [item for chunk in generate(100_000, seed=3, chunk_size=777)
                                             for item in chunk][0].postedAt)

    def test_synthetic_profile_resume_and_documents_generate(self):
        with tempfile.TemporaryDirectory() as directory:
            manifest = generate_dataset(directory, seed=2, opportunities=4, profiles=3, job_descriptions=4,
                                        resumes=5, document_count=2, chunk_size=2)
            self.assertEqual(manifest["candidateProfiles"], 3)
            self.assertEqual(len((Path(directory) / "opportunities.jsonl").read_text().splitlines()), 4)
            self.assertEqual(len(list((Path(directory) / "resume_pdfs").glob("*.pdf"))), 2)
            self.assertEqual(len(list((Path(directory) / "resume_docx").glob("*.docx"))), 2)
            resume_records = [json.loads(line) for line in (Path(directory) / "resume_texts.jsonl").read_text().splitlines()]
            self.assertTrue(all(item["isSynthetic"] and item["dataEnvironment"] == "test" for item in resume_records))
            self.assertEqual(resume_records[0]["targetJobDescriptionId"], "synthetic-jd-000000")
            pdf_path = next((Path(directory) / "resume_pdfs").glob("*.pdf"))
            self.assertTrue(pdf_path.read_bytes().startswith(b"%PDF-1.4"))
            docx_path = next((Path(directory) / "resume_docx").glob("*.docx"))
            with zipfile.ZipFile(docx_path) as archive:
                self.assertIsNone(archive.testzip())

    def test_csv_import(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "jobs.csv"
            path.write_text("id,title,company\n1,Engineer,Example\n", encoding="utf-8")
            self.assertEqual(load_file(path)[0]["title"], "Engineer")

    def test_fake_job_research_import_rejects_submission_template_and_preserves_label(self):
        with tempfile.TemporaryDirectory() as directory:
            directory = Path(directory)
            template = directory / "job_postings_sample_submission.csv"
            template.write_text("id,fraudulent\n1,0\n", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "sample_submission.csv is only a template"):
                import_research_csv(template, directory / "out")
            train = directory / "job_postings_train.csv"
            train.write_text("id,title,description,company_profile,requirements,benefits,employment_type,telecommuting,fraudulent\n"
                "1,Engineer,Build data systems,Example profile,Python and SQL,Health plan,Full-time,0,0\n", encoding="utf-8")
            manifest = import_research_csv(train, directory / "out")
            self.assertEqual(manifest["rows"], 1)
            record = json.loads((directory / "out" / "fake_job_postings_research.jsonl").read_text().strip())
            self.assertEqual(record["sourceMetadata"]["researchLabel"], "0")
            self.assertEqual(record["linkRiskStatus"], "unverified")
            self.assertEqual(record["dataQualityStatus"], "research_only")

    def test_optional_storage_adapters_respect_publication_policy(self):
        class Result:
            upserted_count, modified_count, matched_count = 1, 0, 0
        class Collection:
            def bulk_write(self, operations, ordered):
                self.operations = operations
                return Result()
        collection = Collection()
        loader = MongoOpportunityLoader(collection)
        accepted = Opportunity(opportunityId="safe", sourceOpportunityId="1", sourceId="s", sourceName="s",
            sourceCategory="job", title="Engineer", organization="Example", description="",
            category="job", linkRiskStatus="no_risk_detected")
        unverified = Opportunity(opportunityId="unknown", sourceOpportunityId="2", sourceId="s", sourceName="s",
            sourceCategory="job", title="Engineer", organization="Example", description="",
            category="job", linkRiskStatus="unverified")
        report = loader.upsert([accepted, unverified])
        self.assertEqual(report["inserted"], 1)
        self.assertEqual(report["skippedByPolicy"], 1)
        class S3Client:
            def put_object(self, **kwargs):
                self.kwargs = kwargs
        client = S3Client()
        target = S3JsonlStorage("test-bucket", client=client).write([{"ok": True}], source_id="fixture", run_id="run1")
        self.assertTrue(target.startswith("s3://test-bucket/"))
        self.assertIn(b'{"ok": true}', client.kwargs["Body"].getvalue())

    def test_streaming_dataset_profile_counts_records_and_missing_fields(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "sample.jsonl"
            path.write_text('{"category":"job","isSynthetic":true,"dataEnvironment":"test","requiredSkills":["Python"]}\n', encoding="utf-8")
            report = profile_jsonl(path)
            self.assertEqual(report["records"], 1)
            self.assertEqual(report["syntheticRecords"], 1)
            self.assertEqual(report["categoryCounts"]["job"], 1)
            self.assertEqual(report["topRequiredSkills"], [("Python", 1)])

    def test_streaming_pipeline_chunks_and_deduplicates_across_boundaries(self):
        with tempfile.TemporaryDirectory() as directory:
            rows = [
                {"id": "a", "title": "Data Engineer", "company": "Example", "description": "Build pipelines", "url": "https://jobs.example/a"},
                {"id": "b", "title": "Data Engineer", "company": "Example", "description": "Build pipelines", "url": "https://jobs.example/b"},
                {"id": "c", "company": "No title"},
            ]
            report = run_stream(iter(rows), source_id="fixture", source_name="Fixture", storage_root=directory, batch_size=1)
            self.assertEqual(report["chunks"], 3)
            self.assertEqual(report["fetched"], 3)
            self.assertEqual(report["duplicates"], 1)
            self.assertEqual(report["rejected"], 1)
            self.assertEqual(report["unique"], 1)
            self.assertTrue(Path(report["reportPath"]).is_file())

    def test_streaming_import_preserves_synthetic_isolation(self):
        row = {"opportunityId": "synthetic-1", "sourceOpportunityId": "s1", "sourceId": "synthetic_generator",
            "sourceName": "synthetic_generator", "sourceCategory": "job", "title": "Engineer",
            "organization": "Example", "description": "Synthetic fixture", "category": "job",
            "applicationUrl": "https://jobs.synthetic.invalid/1", "isSynthetic": True,
            "dataEnvironment": "test", "sourceMetadata": {"syntheticQualityCase": "complete"}}
        report = run_stream(iter([row]), source_id="json", source_name="JSON import", dry_run=True)
        self.assertEqual(report["publicationEligible"], 0)
        self.assertEqual(report["riskStatusCounts"], {"unverified": 1})

    def test_pydantic_opportunity_contract_rejects_bad_enums_and_synthetic_leakage(self):
        payload = {"opportunityId": "1", "sourceOpportunityId": "1", "sourceId": "s", "sourceName": "s",
            "sourceCategory": "job", "title": "Engineer", "organization": "Example", "category": "job"}
        self.assertEqual(OpportunitySchema.model_validate(payload).category, "job")
        with self.assertRaises(ValidationError):
            OpportunitySchema.model_validate({**payload, "category": "made_up"})
        with self.assertRaises(ValidationError):
            OpportunitySchema.model_validate({**payload, "isSynthetic": True, "dataEnvironment": "production"})

    def test_onet_skill_taxonomy_normalizes_and_preserves_original_labels(self):
        with tempfile.TemporaryDirectory() as directory:
            directory = Path(directory)
            essential = directory / "essential.csv"
            software = directory / "software.csv"
            essential.write_text("skill_name\nPython\nSQL\n", encoding="utf-8")
            software.write_text("software_skill\nKubernetes\nAmazon Web Services\n", encoding="utf-8")
            taxonomy = SkillTaxonomy.from_csv_exports(essential, software)
            record = from_source({"id": "1", "title": "Data Engineer", "company": "Example", "skills": "AWS; python; SQL"},
                                 "fixture", "Fixture", skill_taxonomy=taxonomy)
            self.assertEqual(record.requiredSkills, ["Amazon Web Services", "Python", "SQL"])
            self.assertEqual(record.sourceMetadata["skillNormalization"]["required"][0],
                             {"original": "AWS", "normalized": "Amazon Web Services"})

    def test_retry_uses_bounded_jitter_for_transient_errors(self):
        attempts = []
        delays = []
        def operation():
            attempts.append(1)
            if len(attempts) < 3:
                raise TimeoutError("temporary")
            return "ok"
        self.assertEqual(retry(operation, attempts=3, sleeper=delays.append, random_fn=lambda: 0), "ok")
        self.assertEqual(len(attempts), 3)
        self.assertEqual(delays, [0.125, 0.25])

    def test_dataset_specific_fields_and_fraud_label_are_mapped_safely(self):
        record = from_source({"id": "44", "title": "Analyst", "company_name": "Example Co",
            "workplace_type": "On-site", "url": "https://example.test/job/44", "fraudulent": 1},
            "kaggle_fake_jobs", "Kaggle Fake Job Postings")
        self.assertEqual(record.organization, "Example Co")
        self.assertEqual(record.workMode, "onsite")
        self.assertEqual(record.sourceMetadata["researchLabel"], 1)
        self.assertEqual(record.linkRiskStatus, "unverified")
        self.assertEqual(parse_datetime(1_700_000_000_000).year, 2023)

    def test_huggingface_dataset_profile_maps_real_columns(self):
        record = from_source({"url": "https://careers.example/job/1", "company_name": "Example Inc",
            "title": "Data Engineer", "department": "Engineering", "workplace_type": "On-site",
            "city": "Pune", "country_code": "IN", "employment_type": "full-time",
            "posted_at": "2026-10-01", "salary_min": 1000, "salary_max": 2000,
            "salary_currency": "INR", "salary_period": "year", "ats": "example"},
            "huggingface_25k", "Hugging Face", mapping=HUGGINGFACE_25K_MAPPING)
        self.assertEqual(record.location, "Pune")
        self.assertEqual(record.country, "IN")
        self.assertEqual(record.workMode, "onsite")
        self.assertEqual(record.salary["minimum"], 1000)
        self.assertEqual(record.sourceMetadata["ats"], "example")


if __name__ == "__main__":
    unittest.main()
