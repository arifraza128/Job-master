"""MongoDB operational loader. Callers must supply an existing configured database/collection."""
from dataclasses import asdict, is_dataclass
from datetime import datetime, timezone
from .models import Opportunity
from .risk import eligible_for_publication


class MongoOpportunityLoader:
    def __init__(self, collection):
        self.collection = collection

    def ensure_indexes(self):
        definitions = [
            ([('opportunityId', 1)], {"unique": True, "name": "uq_opportunity_id"}),
            ([('sourceId', 1), ('sourceOpportunityId', 1)], {"unique": True, "name": "uq_source_opportunity"}),
            ([('category', 1), ('status', 1), ('applicationDeadline', 1)], {"name": "idx_category_status_deadline"}),
            ([('location', 1), ('workMode', 1)], {"name": "idx_location_work_mode"}),
            ([('requiredSkills', 1)], {"name": "idx_required_skills"}),
            ([('postedAt', -1)], {"name": "idx_posted_at"}),
            ([('lastVerifiedAt', -1)], {"name": "idx_last_verified_at"}),
        ]
        return self.collection.create_indexes([
            __import__("pymongo").IndexModel(keys, **options) for keys, options in definitions
        ])

    def upsert(self, records, *, now=None):
        try:
            from pymongo import UpdateOne
        except ImportError as exc:
            raise RuntimeError("Install pymongo to use MongoDB loading") from exc
        now = now or datetime.now(timezone.utc)
        eligible, skipped = [], 0
        for record in records:
            if not eligible_for_publication(record):
                skipped += 1
                continue
            document = asdict(record) if is_dataclass(record) else dict(record)
            first_seen = document.pop("firstSeenAt", now)
            document["lastSeenAt"] = now
            document["updatedAt"] = now
            eligible.append(UpdateOne({"opportunityId": document["opportunityId"]},
                {"$set": document, "$setOnInsert": {"firstSeenAt": first_seen}}, upsert=True))
        if not eligible:
            return {"attempted": 0, "skippedByPolicy": skipped, "inserted": 0, "modified": 0, "matched": 0}
        result = self.collection.bulk_write(eligible, ordered=False)
        return {"attempted": len(eligible), "skippedByPolicy": skipped,
            "inserted": result.upserted_count, "modified": result.modified_count,
            "matched": result.matched_count}
