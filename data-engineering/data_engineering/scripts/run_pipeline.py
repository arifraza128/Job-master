"""Run the local ingestion pipeline from CSV/JSON or configured public job boards."""
import argparse
import json
import os
from itertools import islice
from pathlib import Path
from ..pipeline import run_stream
from ..sources import adzuna, greenhouse, iter_adzuna, iter_file, lever
from ..dataset_profiles import HUGGINGFACE_25K_MAPPING
from ..config import Settings
from ..storage_s3 import S3JsonlStorage
from ..storage import LocalRawStorage
from ..storage_mongodb import MongoOpportunityLoader
from ..taxonomy.skill_normalizer import SkillTaxonomy


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", choices=["csv", "json", "huggingface", "greenhouse", "lever", "adzuna"], required=True)
    parser.add_argument("--input", help="CSV/JSON path")
    parser.add_argument("--board-token")
    parser.add_argument("--site")
    parser.add_argument("--keywords")
    parser.add_argument("--location")
    parser.add_argument("--pages", type=int, default=1, help="Adzuna result pages to request")
    parser.add_argument("--source-id")
    parser.add_argument("--category", default="job")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--limit", type=int)
    parser.add_argument("--batch-size", type=int, default=1000)
    parser.add_argument("--mapping", help="JSON mapping canonical fields to source columns")
    parser.add_argument("--storage", default=os.getenv("DATA_ENGINEERING_STORAGE", "data"))
    parser.add_argument("--storage-backend", choices=["local", "s3"], default="local")
    parser.add_argument("--load-mongodb", action="store_true", help="Upsert publication-eligible records to configured MongoDB")
    parser.add_argument("--onet-taxonomy", help="Directory containing standardized O*NET skill CSVs")
    args = parser.parse_args()
    if args.source in {"csv", "json", "huggingface"}:
        if not args.input:
            parser.error("--input is required for CSV/JSON")
        records = iter_file(args.input)
    elif args.source == "greenhouse":
        records = greenhouse(args.board_token or os.getenv("GREENHOUSE_BOARD_TOKEN"))
    elif args.source == "lever":
        records = lever(args.site or os.getenv("LEVER_SITE"))
    else:
        records = iter_adzuna(what=args.keywords, where=args.location, pages=args.pages)
    if args.limit is not None:
        records = islice(records, args.limit)
    mapping = json.loads(Path(args.mapping).read_text(encoding="utf-8")) if args.mapping else (HUGGINGFACE_25K_MAPPING if args.source == "huggingface" else None)
    settings = Settings.from_environment()
    taxonomy_dir = Path(args.onet_taxonomy) if args.onet_taxonomy else Path(__file__).resolve().parents[2] / "datasets" / "incoming" / "onet_31_1" / "processed"
    essential_taxonomy = taxonomy_dir / "essential_skills_standardized.csv"
    software_taxonomy = taxonomy_dir / "software_skills_standardized.csv"
    skill_taxonomy = SkillTaxonomy.from_csv_exports(essential_taxonomy, software_taxonomy) if essential_taxonomy.is_file() and software_taxonomy.is_file() else None
    storage = None
    if args.storage_backend == "s3":
        if not settings.s3_bucket:
            parser.error("Set DATA_ENGINEERING_S3_BUCKET before selecting --storage-backend s3")
        storage = S3JsonlStorage(settings.s3_bucket, prefix=settings.s3_prefix, region_name=settings.aws_region)
    else:
        storage = LocalRawStorage(args.storage)
    if args.batch_size < 1:
        parser.error("--batch-size must be at least 1")
    client = None
    mongodb_loader = None
    if args.load_mongodb:
        if args.dry_run:
            parser.error("--load-mongodb cannot be combined with --dry-run")
        if not settings.mongodb_uri:
            parser.error("Set MONGODB_URI before using --load-mongodb")
        from pymongo import MongoClient
        client = MongoClient(settings.mongodb_uri, serverSelectionTimeoutMS=5000)
        collection = client[settings.mongodb_database][settings.mongodb_collection]
        mongodb_loader = MongoOpportunityLoader(collection)
        mongodb_loader.ensure_indexes()
    try:
        report = run_stream(records, source_id=args.source_id or args.source, source_name=args.source,
            category=args.category, mapping=mapping, skill_taxonomy=skill_taxonomy,
            storage_root=args.storage, storage=storage, batch_size=args.batch_size,
            dry_run=args.dry_run, mongodb_loader=mongodb_loader)
    finally:
        if client:
            client.close()
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
