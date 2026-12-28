"""Normalize the O*NET 31.1 Essential Skills and Software Skills CSV exports."""
import csv
import hashlib
import json
from collections import defaultdict
from pathlib import Path

ESSENTIAL_COLUMNS = {"O*NET-SOC Code", "Title", "Element ID", "Element Name", "Scale ID", "Data Value"}
SOFTWARE_COLUMNS = {"O*NET-SOC Code", "Title", "Workplace Example", "Element ID", "Element Name", "Hot Technology", "In Demand"}


def _read(path, required):
    path = Path(path)
    with path.open("r", encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream)
        columns = set(reader.fieldnames or ())
        missing = required - columns
        if missing:
            raise ValueError(f"{path.name} missing columns: {', '.join(sorted(missing))}")
        rows = list(reader)
    return path, rows


def _sha256(path):
    digest = hashlib.sha256()
    with Path(path).open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def import_onet(essential_path, software_path, output_dir):
    essential_path, essential = _read(essential_path, ESSENTIAL_COLUMNS)
    software_path, software = _read(software_path, SOFTWARE_COLUMNS)
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    grouped = defaultdict(dict)
    metadata = {}
    for row in essential:
        key = (row["O*NET-SOC Code"], row["Element ID"])
        grouped[key][row["Scale ID"]] = row["Data Value"]
        metadata[(key, row["Scale ID"])] = row
    essential_output = output_dir / "essential_skills_standardized.csv"
    essential_fields = ["occupation_code", "occupation_title", "skill_id", "skill_name", "importance",
                        "level", "recommend_suppress_importance", "recommend_suppress_level",
                        "not_relevant_importance", "not_relevant_level", "reference_date", "domain_source"]
    with essential_output.open("w", encoding="utf-8", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=essential_fields)
        writer.writeheader()
        for key in sorted(grouped):
            row = metadata.get((key, "IM"), metadata.get((key, "LV"), {}))
            importance_row = metadata.get((key, "IM"), {})
            level_row = metadata.get((key, "LV"), {})
            writer.writerow({"occupation_code": key[0], "occupation_title": row["Title"],
                "skill_id": key[1], "skill_name": row["Element Name"],
                "importance": grouped[key].get("IM", ""), "level": grouped[key].get("LV", ""),
                "recommend_suppress_importance": importance_row.get("Recommend Suppress", ""),
                "recommend_suppress_level": level_row.get("Recommend Suppress", ""),
                "not_relevant_importance": importance_row.get("Not Relevant", ""),
                "not_relevant_level": level_row.get("Not Relevant", ""),
                "reference_date": row.get("Date", ""),
                "domain_source": row.get("Domain Source", "")})

    software_output = output_dir / "software_skills_standardized.csv"
    software_fields = ["occupation_code", "occupation_title", "software_skill", "element_id", "element_name",
                       "hot_technology", "in_demand"]
    with software_output.open("w", encoding="utf-8", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=software_fields)
        writer.writeheader()
        for row in software:
            writer.writerow({"occupation_code": row["O*NET-SOC Code"], "occupation_title": row["Title"],
                "software_skill": row["Workplace Example"], "element_id": row["Element ID"],
                "element_name": row["Element Name"], "hot_technology": row["Hot Technology"],
                "in_demand": row["In Demand"]})

    manifest = {"source": "O*NET Database", "version": "31.1", "source_url": "https://www.onetcenter.org/database.html",
        "attribution": "O*NET 31.1 Database; review O*NET license exceptions before redistribution.",
        "files": [
            {"name": essential_path.name, "input_rows": len(essential), "sha256": _sha256(essential_path),
             "occupation_codes": len({r["O*NET-SOC Code"] for r in essential}),
             "skill_elements": len({r["Element ID"] for r in essential}), "output": essential_output.name,
             "output_rows": len(grouped)},
            {"name": software_path.name, "input_rows": len(software), "sha256": _sha256(software_path),
             "occupation_codes": len({r["O*NET-SOC Code"] for r in software}),
             "software_skills": len({r["Workplace Example"] for r in software}), "output": software_output.name,
             "output_rows": len(software)}],
        "quality_notes": ["O*NET values and suppression/relevance flags are preserved.",
                          "Essential-skill importance and level scales are pivoted onto one occupation-skill row."],
        "outputs": [essential_output.name, software_output.name]}
    manifest_path = output_dir / "import_manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest
