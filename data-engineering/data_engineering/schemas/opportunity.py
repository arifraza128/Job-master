"""Pydantic contract for standardized opportunities."""
from datetime import datetime
from typing import Any
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator
from ..models import Category, LinkRiskStatus, RecordStatus, WorkMode


class OpportunitySchema(BaseModel):
    model_config = ConfigDict(extra="forbid", use_enum_values=True)

    opportunityId: str
    sourceOpportunityId: str
    sourceId: str
    sourceName: str
    sourceCategory: str
    title: str
    organization: str
    description: str = ""
    category: Category
    subCategory: str | None = None
    location: str | None = None
    country: str | None = None
    workMode: WorkMode = WorkMode.UNSPECIFIED
    employmentType: str | None = None
    requiredSkills: list[str] = Field(default_factory=list)
    preferredSkills: list[str] = Field(default_factory=list)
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
    status: RecordStatus = RecordStatus.ACTIVE
    linkRiskStatus: LinkRiskStatus = LinkRiskStatus.UNVERIFIED
    linkRiskScore: float | None = None
    isSynthetic: bool = False
    dataEnvironment: str = "production"
    dataQualityStatus: str = "unvalidated"
    firstSeenAt: datetime | None = None
    lastSeenAt: datetime | None = None
    lastVerifiedAt: datetime | None = None
    createdAt: datetime | None = None
    updatedAt: datetime | None = None
    sourceMetadata: dict[str, Any] = Field(default_factory=dict)

    @field_validator("opportunityId", "sourceOpportunityId", "sourceId", "sourceName", "title", "organization")
    @classmethod
    def required_text_must_not_be_blank(cls, value):
        if not value.strip():
            raise ValueError("must not be blank")
        return value.strip()

    @field_validator("applicationUrl", "sourceUrl")
    @classmethod
    def absolute_http_url(cls, value):
        if value is not None and not value.startswith(("https://", "http://")):
            raise ValueError("must be an absolute HTTP(S) URL")
        return value

    @field_validator("linkRiskScore")
    @classmethod
    def score_between_zero_and_one(cls, value):
        if value is not None and not 0 <= value <= 1:
            raise ValueError("must be between 0 and 1")
        return value

    @model_validator(mode="after")
    def synthetic_records_are_test_only(self):
        if self.isSynthetic and self.dataEnvironment != "test":
            raise ValueError("synthetic records must use dataEnvironment=test")
        return self
