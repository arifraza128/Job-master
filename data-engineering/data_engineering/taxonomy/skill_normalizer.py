"""Case-insensitive O*NET-backed skill normalization with original values preserved."""
import csv
from pathlib import Path
from ..transform import SKILL_ALIASES


class SkillTaxonomy:
    def __init__(self, labels=()):
        self.labels = {}
        for label in labels:
            if label and label.strip():
                self.labels.setdefault(label.strip().casefold(), label.strip())

    @classmethod
    def from_csv_exports(cls, essential_path, software_path):
        labels = []
        with Path(essential_path).open(encoding="utf-8-sig", newline="") as stream:
            labels.extend(row["skill_name"] for row in csv.DictReader(stream))
        with Path(software_path).open(encoding="utf-8-sig", newline="") as stream:
            labels.extend(row["software_skill"] for row in csv.DictReader(stream))
        return cls(labels)

    def normalize(self, value):
        raw = str(value or "").strip()
        if not raw:
            return ""
        alias = SKILL_ALIASES.get(raw.casefold(), raw)
        return self.labels.get(alias.casefold(), alias)

    def normalize_list(self, values):
        if isinstance(values, str):
            values = values.replace("|", ",").replace(";", ",").split(",")
        original = [str(value).strip() for value in (values or []) if str(value).strip()]
        normalized = list(dict.fromkeys(self.normalize(value) for value in original))
        mapping = [{"original": before, "normalized": self.normalize(before)} for before in original]
        return normalized, mapping
