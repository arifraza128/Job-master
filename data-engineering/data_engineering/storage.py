"""Local partitioned JSONL bronze storage; S3 can be added behind this interface."""
import json
from dataclasses import asdict
from datetime import date, datetime, timezone
from pathlib import Path


def json_default(value):
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    raise TypeError(f"Cannot serialize {type(value).__name__}")


class LocalRawStorage:
    def __init__(self, root="data"):
        self.root = Path(root)

    def write(self, records, *, source_id, run_id, layer="bronze"):
        now = datetime.now(timezone.utc)
        path = self.root / layer / "opportunities" / f"year={now:%Y}" / f"month={now:%m}" / f"day={now:%d}" / f"source={source_id}" / f"run={run_id}.jsonl"
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("w", encoding="utf-8") as handle:
            for record in records:
                handle.write(json.dumps(record, default=json_default, ensure_ascii=False) + "\n")
        return path

    def write_opportunities(self, records, *, source_id, run_id, layer):
        """Persist transformed JSON-serializable opportunities in a named layer."""
        return self.write((record.to_dict() if hasattr(record, "to_dict") else record
                           for record in records), source_id=source_id, run_id=run_id, layer=layer)
