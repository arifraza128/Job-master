"""Streaming JSONL data-quality and distribution report."""
import json
from collections import Counter
from pathlib import Path

OPTIONAL_FIELDS = ("description", "location", "workMode", "employmentType", "requiredSkills",
                   "applicationDeadline", "postedAt", "applicationUrl")


def profile_jsonl(path):
    path = Path(path)
    totals = Counter()
    categories, sources, dates, risks, quality, skills = (Counter() for _ in range(6))
    missing = Counter()
    with path.open(encoding="utf-8") as stream:
        for line in stream:
            if not line.strip():
                continue
            try:
                row = json.loads(line)
            except json.JSONDecodeError:
                totals["malformedLines"] += 1
                continue
            totals["records"] += 1
            totals["synthetic"] += bool(row.get("isSynthetic"))
            totals["production"] += row.get("dataEnvironment") == "production"
            categories[str(row.get("category", "missing"))] += 1
            sources[str(row.get("sourceName", row.get("sourceId", "missing")))] += 1
            risks[str(row.get("linkRiskStatus", "missing"))] += 1
            quality[str(row.get("dataQualityStatus", "missing"))] += 1
            posted = row.get("postedAt")
            dates[str(posted)[:10] if posted else "missing"] += 1
            for field in OPTIONAL_FIELDS:
                value = row.get(field)
                if value is None or value == "" or value == []:
                    missing[field] += 1
            for skill in row.get("requiredSkills") or []:
                skills[str(skill)] += 1
    total = totals["records"]
    return {"file": str(path), "records": total, "malformedLines": totals["malformedLines"],
        "syntheticRecords": totals["synthetic"], "productionRecords": totals["production"],
        "categoryCounts": dict(categories), "sourceCounts": dict(sources), "postedDateCounts": dict(dates),
        "linkRiskCounts": dict(risks), "qualityCounts": dict(quality), "missingOptionalFieldCounts": dict(missing),
        "topRequiredSkills": skills.most_common(50)}
