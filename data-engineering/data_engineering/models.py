"""Canonical opportunity model and validation enums."""
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from enum import StrEnum
from typing import Any


class Category(StrEnum):
    JOB = "job"
    INTERNSHIP = "internship"
    HACKATHON = "hackathon"
    COMPETITION = "competition"
    EVENT = "event"
    WORKSHOP = "workshop"
    CERTIFICATION = "certification"


class WorkMode(StrEnum):
    REMOTE = "remote"
    HYBRID = "hybrid"
    ONSITE = "onsite"
    UNSPECIFIED = "unspecified"


class RecordStatus(StrEnum):
    ACTIVE = "active"
    EXPIRED = "expired"
    DRAFT = "draft"
    CLOSED = "closed"


class LinkRiskStatus(StrEnum):
    NO_RISK_DETECTED = "no_risk_detected"
    POTENTIALLY_RISKY = "potentially_risky"
    UNVERIFIED = "unverified"
    MANUAL_REVIEW = "manual_review"


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


@dataclass(slots=True)
class Opportunity:
    opportunityId: str
    sourceOpportunityId: str
    sourceId: str
    sourceName: str
    sourceCategory: str
    title: str
    organization: str
    description: str
    category: str
    subCategory: str | None = None
    location: str | None = None
    country: str | None = None
    workMode: str = WorkMode.UNSPECIFIED
    employmentType: str | None = None
    requiredSkills: list[str] = field(default_factory=list)
    preferredSkills: list[str] = field(default_factory=list)
    eligibility: str | None = None
    experienceLevel: str | None = None
    education: str | None = None
    salary: dict[str, Any] | None = None
    currency: str | None = None
    applicationDeadline: datetime | None = None
    postedAt: datetime | None = None
    applicationUrl: str | None = None
    canonicalUrl: str | None = None
    sourceUrl: str | None = None
    status: str = RecordStatus.ACTIVE
    linkRiskStatus: str = LinkRiskStatus.UNVERIFIED
    linkRiskScore: float | None = None
    isSynthetic: bool = False
    dataEnvironment: str = "production"
    dataQualityStatus: str = "unvalidated"
    firstSeenAt: datetime = field(default_factory=utc_now)
    lastSeenAt: datetime = field(default_factory=utc_now)
    lastVerifiedAt: datetime | None = None
    createdAt: datetime = field(default_factory=utc_now)
    updatedAt: datetime = field(default_factory=utc_now)
    sourceMetadata: dict[str, Any] = field(default_factory=dict)

    def validate(self) -> list[str]:
        errors: list[str] = []
        for name in ("opportunityId", "sourceOpportunityId", "sourceId", "sourceName", "title", "organization"):
            if not str(getattr(self, name, "") or "").strip():
                errors.append(f"{name} is required")
        if self.category not in {x.value for x in Category}:
            errors.append("category is not supported")
        if self.workMode not in {x.value for x in WorkMode}:
            errors.append("workMode is not supported")
        if self.status not in {x.value for x in RecordStatus}:
            errors.append("status is not supported")
        if self.linkRiskStatus not in {x.value for x in LinkRiskStatus}:
            errors.append("linkRiskStatus is not supported")
        if not isinstance(self.requiredSkills, list) or not isinstance(self.preferredSkills, list):
            errors.append("skills must be lists")
        if self.applicationUrl and not self.applicationUrl.startswith(("https://", "http://")):
            errors.append("applicationUrl must be an absolute HTTP(S) URL")
        if self.isSynthetic and self.dataEnvironment != "test":
            errors.append("synthetic records must use dataEnvironment=test")
        return errors

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)
