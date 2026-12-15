from __future__ import annotations

from typing import Any

from pydantic import BaseModel, Field


class ParseabilitySchema(BaseModel):
    status: str
    score: int
    extraction_success: bool
    page_count: int
    contact_extracted: dict[str, bool]
    sections_detected: list[str]
    layout_risks: list[str]
    anti_gaming_flags: list[str]
    issues: list[str]
    notes: list[str]


class ResumeParseResponse(BaseModel):
    resume_id: str
    file_type: str
    is_transient: bool
    contact: dict[str, str | None]
    sections: dict[str, str]
    skills_found: list[dict[str, Any]]
    estimated_years_experience: float
    parseability: ParseabilitySchema
    prompt_injection_flags: list[str]


class JDParseRequest(BaseModel):
    jd_text: str = Field(..., min_length=1, max_length=50_000)


class JDParseResponse(BaseModel):
    title: str | None
    seniority_level: str | None
    required_years_experience: float | None
    required_skills: list[str]
    preferred_skills: list[str]
    responsibilities: list[str]
    education_requirements: list[str]
    domains: list[str]
    is_too_short_or_ambiguous: bool
    ambiguity_warnings: list[str]
    prompt_injection_flags: list[str]


class ComponentScoreSchema(BaseModel):
    name: str
    score: float
    max_score: float
    applicable: bool
    matched: list[str]
    not_evidenced: list[str]
    evidence: list[str]
    confidence: str
    notes: str


class RecommendationSchema(BaseModel):
    id: str
    priority: str
    category: str
    title: str
    reason: str
    evidence_source: str
    safe_to_apply: bool
    requires_user_confirmation: bool
    suggested_action: str


class AnalysisResponse(BaseModel):
    analysis_id: str
    resume_id: str | None
    match_score: int
    baseline_score: int
    ml_calibrated_score: int | None
    domain_compatibility_prob: float | None
    score_type: str
    confidence_level: str
    confidence_band: list[int]
    abstained: bool
    one_line_summary: str
    parseability: ParseabilitySchema
    components: list[ComponentScoreSchema]
    weights_used: dict[str, float]
    lexical_signals: dict[str, float]
    recommendations: list[RecommendationSchema]
    skills_to_develop_or_confirm: list[dict[str, str]]
    model_version: str
    taxonomy_version: str
    input_fingerprint: str
    limitations: list[str]


class SuggestionsRequest(BaseModel):
    jd_text: str = Field(..., min_length=1, max_length=50_000)


class SuggestionsResponse(BaseModel):
    resume_id: str
    recommendations: list[RecommendationSchema]
    skills_to_develop_or_confirm: list[dict[str, str]]
    policy_note: str


class GenerateResumeRequest(BaseModel):
    output_format: str = Field(default="latex", pattern="^(latex|docx|pdf)$")
    user_confirmed_skills: list[str] = Field(default_factory=list)
    approved_summary_override: str | None = None
    approved_bullet_edits: dict[str, str] = Field(default_factory=dict)
    user_approved: bool = Field(default=True)


class GenerateResumeResponse(BaseModel):
    resume_id: str
    output_format: str
    filename: str
    revised_plain_text: str
    diff_unified: str
    change_log: list[dict[str, str]]
    latex_source: str | None
    file_base64: str
    validation: dict[str, Any]


class DeleteResumeResponse(BaseModel):
    resume_id: str
    deleted: bool
    purged_analyses_count: int
    purged_file_on_disk: bool
    verified_db_absent: bool
