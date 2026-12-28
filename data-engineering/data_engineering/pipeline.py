"""Manual local pipeline runner."""
from collections import Counter
from datetime import datetime, timezone
from uuid import uuid4
from itertools import islice
import hashlib
import re
from .dedup import deduplicate
from .models import LinkRiskStatus
from .risk import eligible_for_publication
from pydantic import ValidationError
from .schemas.opportunity import OpportunitySchema
from .storage import LocalRawStorage
from .transform import from_source
from .transform import normalize_url


def run(records, *, source_id, source_name, category="job", mapping=None, skill_taxonomy=None,
        storage_root="data", storage=None, dry_run=False):
    started = datetime.now(timezone.utc)
    run_id = f"ingestion_{started:%Y%m%d}_{uuid4().hex[:8]}"
    storage = storage or LocalRawStorage(storage_root)
    raw_path = None if dry_run else storage.write(records, source_id=source_id, run_id=run_id)
    transformed = [from_source(row, source_id, source_name, category, mapping, skill_taxonomy) for row in records]
    rejected = []
    valid = []
    for item in transformed:
        item.linkRiskStatus = LinkRiskStatus.UNVERIFIED
        try:
            OpportunitySchema.model_validate(item.to_dict())
            errors = []
        except ValidationError as exc:
            errors = [f"{'.'.join(str(part) for part in error['loc'])}: {error['msg']}" for error in exc.errors()]
        if errors:
            item.dataQualityStatus = "rejected"
            rejected.append({"record": item.to_dict(), "reasons": errors})
        else:
            item.dataQualityStatus = "valid"
            valid.append(item)
    unique, duplicates = deduplicate(valid)
    publishable = [item for item in unique if eligible_for_publication(item)]
    layer_paths = {}
    if not dry_run:
        layer_paths["silver"] = str(storage.write_opportunities(transformed, source_id=source_id, run_id=run_id, layer="silver/standardized"))
        layer_paths["validated"] = str(storage.write_opportunities(valid, source_id=source_id, run_id=run_id, layer="silver/validated"))
        layer_paths["rejected"] = str(storage.write_opportunities(rejected, source_id=source_id, run_id=run_id, layer="metadata/rejections"))
        layer_paths["gold"] = str(storage.write_opportunities(publishable, source_id=source_id, run_id=run_id, layer="gold/opportunities"))
    ended = datetime.now(timezone.utc)
    report = {"runId": run_id, "startedAt": started.isoformat(), "endedAt": ended.isoformat(),
        "status": "success_with_warnings" if rejected or duplicates else "success", "fetched": len(records),
        "transformed": len(transformed), "rejected": len(rejected), "duplicates": len(duplicates),
        "publicationEligible": len(publishable),
        "riskStatusCounts": dict(Counter(x.linkRiskStatus for x in unique)),
        "rawPath": str(raw_path) if raw_path else None, "layerPaths": layer_paths, "dryRun": dry_run,
        "records": [item.to_dict() for item in unique], "rejectionDetails": rejected}
    if not dry_run:
        report_record = {key: value for key, value in report.items() if key not in {"records", "rejectionDetails", "reportPath"}}
        report["reportPath"] = storage.write([report_record], source_id=source_id, run_id=run_id,
                                               layer="metadata/ingestion_runs")
    return report


def _record_fingerprint(record):
    payload = "|".join((str(record.get("organization", "")).lower().strip(),
        str(record.get("title", "")).lower().strip(), str(record.get("location") or "").lower().strip(),
        re.sub(r"\W+", " ", str(record.get("description", "")).lower())[:1000]))
    return hashlib.sha256(payload.encode()).hexdigest()


def run_stream(records, *, source_id, source_name, category="job", mapping=None, skill_taxonomy=None,
               storage_root="data", storage=None, batch_size=1000, dry_run=False, mongodb_loader=None):
    """Process a source iterator in bounded batches; only deduplication keys persist in memory."""
    if batch_size < 1:
        raise ValueError("batch_size must be at least 1")
    started = datetime.now(timezone.utc)
    run_id = f"ingestion_{started:%Y%m%d}_{uuid4().hex[:8]}"
    storage = storage or LocalRawStorage(storage_root)
    totals = Counter()
    seen_source, seen_url, seen_content = set(), set(), set()
    link_counts = Counter()
    mongo_totals = Counter()
    chunk_number = 0
    iterator = iter(records)
    while True:
        batch = list(islice(iterator, batch_size))
        if not batch:
            break
        result = run(batch, source_id=source_id, source_name=source_name, category=category,
                     mapping=mapping, skill_taxonomy=skill_taxonomy, dry_run=True)
        totals["fetched"] += result["fetched"]
        totals["transformed"] += result["transformed"]
        totals["rejected"] += result["rejected"]
        unique = []
        cross_batch_duplicates = 0
        for record in result["records"]:
            source_key = (record["sourceId"], record["sourceOpportunityId"])
            url_key = normalize_url(record.get("canonicalUrl")) if record.get("canonicalUrl") else None
            fingerprint = _record_fingerprint(record)
            if source_key in seen_source or (url_key and url_key in seen_url) or fingerprint in seen_content:
                cross_batch_duplicates += 1
                continue
            seen_source.add(source_key)
            if url_key:
                seen_url.add(url_key)
            seen_content.add(fingerprint)
            unique.append(record)
            link_counts[str(record.get("linkRiskStatus", "unverified"))] += 1
        totals["duplicates"] += result["duplicates"] + cross_batch_duplicates
        if mongodb_loader:
            mongo_result = mongodb_loader.upsert(unique)
            for key, value in mongo_result.items():
                mongo_totals[key] += value
        if not dry_run:
            chunk_run_id = f"{run_id}_chunk{chunk_number:06d}"
            storage.write(batch, source_id=source_id, run_id=chunk_run_id, layer="bronze")
            storage.write_opportunities(unique, source_id=source_id, run_id=chunk_run_id, layer="silver/validated")
            storage.write(result["rejectionDetails"], source_id=source_id, run_id=chunk_run_id, layer="metadata/rejections")
            eligible = [record for record in unique if eligible_for_publication(record)]
            storage.write_opportunities(eligible, source_id=source_id, run_id=chunk_run_id, layer="gold/opportunities")
        totals["unique"] += len(unique)
        totals["publicationEligible"] += sum(eligible_for_publication(record) for record in unique)
        chunk_number += 1
    ended = datetime.now(timezone.utc)
    report = {"runId": run_id, "startedAt": started.isoformat(), "endedAt": ended.isoformat(),
        "status": "success_with_warnings" if totals["rejected"] or totals["duplicates"] else "success",
        "chunks": chunk_number, "batchSize": batch_size, "fetched": totals["fetched"],
        "transformed": totals["transformed"], "rejected": totals["rejected"], "duplicates": totals["duplicates"],
        "unique": totals["unique"], "publicationEligible": totals["publicationEligible"],
        "riskStatusCounts": dict(link_counts), "dryRun": dry_run}
    if mongodb_loader:
        report["mongodbLoad"] = dict(mongo_totals)
    if not dry_run:
        report["reportPath"] = storage.write([report], source_id=source_id, run_id=run_id, layer="metadata/ingestion_runs")
    return report
